"""Contract tests verifying identical response shapes across both backends:
- Primary production backend: Python FastAPI (backend/server.py)
- Tested alternative backend: Node.js Express (backend/node/server.js)

Endpoints covered:
- GET  /api/properties
- GET  /api/blogs
- POST /api/leads/property
- POST /api/auth/login (200 & 401)
- GET  /api/sitemap.xml
"""
from __future__ import annotations

import json
import os
import re
import socket
import subprocess
import sys
import time
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import Dict, Set

import pytest
import requests
from bson import ObjectId
from dotenv import load_dotenv
from pymongo import MongoClient

ROOT_DIR = Path(__file__).resolve().parents[2]
BACKEND_DIR = ROOT_DIR / "backend"
NODE_DIR = BACKEND_DIR / "node"

load_dotenv(BACKEND_DIR / ".env")
load_dotenv(NODE_DIR / ".env")

ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "admin@astitva.com")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD")
if not ADMIN_PASSWORD:
    raise RuntimeError("ADMIN_PASSWORD environment variable is required to run backend contract tests")

EXPECTED_PROPERTY_KEYS: Set[str] = {
    "id",
    "slug",
    "project_name",
    "builder",
    "location",
    "city",
    "starting_price",
    "price_label",
    "property_type",
    "property_category",
    "description",
    "featured_image",
    "images",
    "rera_number",
    "possession_date",
    "availability",
    "google_maps_url",
    "bedrooms",
    "area_sqft",
    "amenities",
    "status",
    "is_featured",
    "created_at",
    "updated_at",
}

EXPECTED_BLOG_SUMMARY_KEYS: Set[str] = {
    "id",
    "title",
    "slug",
    "featured_image",
    "short_description",
    "status",
    "publish_date",
    "author",
    "created_at",
    "updated_at",
}

EXPECTED_BLOG_DETAIL_KEYS: Set[str] = EXPECTED_BLOG_SUMMARY_KEYS | {
    "body",
    "seo_title",
    "seo_description",
    "seo_keywords",
}


def _find_free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1])


def _wait_ready(url: str, timeout: float = 30.0) -> bool:
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            r = requests.get(f"{url}/healthz", timeout=2)
            if r.status_code == 200:
                return True
        except Exception:
            pass
        time.sleep(0.4)
    return False


def _cleanup_test_leads(lead_ids: list[str]) -> None:
    if not lead_ids:
        return
    mongo_uri = os.environ.get("MONGODB_URI") or os.environ.get("MONGO_URL")
    if not mongo_uri:
        return
    db_name = os.environ.get("DB_NAME", "astitva_realestate")
    try:
        client = MongoClient(mongo_uri, serverSelectionTimeoutMS=5000)
        db = client[db_name]
        oids = [ObjectId(lid) for lid in lead_ids if ObjectId.is_valid(lid)]
        if oids:
            db.property_leads.delete_many({"_id": {"$in": oids}})
            db.leads.delete_many({"_id": {"$in": oids}})
        client.close()
    except Exception:
        pass


def _ensure_seed_data() -> None:
    """Seed minimal properties and blogs when running against a fresh/empty CI database."""
    mongo_uri = os.environ.get("MONGODB_URI") or os.environ.get("MONGO_URL")
    if not mongo_uri:
        return
    db_name = os.environ.get("DB_NAME", "astitva_realestate")
    try:
        client = MongoClient(mongo_uri, serverSelectionTimeoutMS=5000)
        db = client[db_name]
        if db.properties.count_documents({"status": "published"}) == 0:
            seed_props_file = ROOT_DIR / "frontend" / "src" / "data" / "seedProperties.json"
            if seed_props_file.exists():
                props = json.loads(seed_props_file.read_text(encoding="utf-8"))
                docs = []
                for p in props:
                    d = dict(p)
                    pid = d.get("id")
                    if pid and ObjectId.is_valid(pid):
                        d["_id"] = ObjectId(pid)
                    docs.append(d)
                if docs:
                    db.properties.insert_many(docs)
        if db.blogs.count_documents({"status": "published"}) == 0:
            seed_blogs_file = ROOT_DIR / "frontend" / "src" / "data" / "seedBlogs.json"
            if seed_blogs_file.exists():
                blogs = json.loads(seed_blogs_file.read_text(encoding="utf-8"))
                docs = []
                for b in blogs:
                    d = dict(b)
                    bid = d.get("id")
                    if bid and ObjectId.is_valid(bid):
                        d["_id"] = ObjectId(bid)
                    docs.append(d)
                if docs:
                    db.blogs.insert_many(docs)
        client.close()
    except Exception:
        pass


@pytest.fixture(scope="module")
def backends() -> Dict[str, str]:
    """Provide base URLs for both Python FastAPI (primary) and Node Express backends.

    Uses CONTRACT_PYTHON_URL / CONTRACT_NODE_URL if supplied and healthy; otherwise
    spawns ephemeral local processes for each backend and terminates them on teardown.
    """
    _ensure_seed_data()
    procs: list[subprocess.Popen] = []
    urls: Dict[str, str] = {}

    env_py = os.environ.get("CONTRACT_PYTHON_URL", "").rstrip("/")
    env_node = os.environ.get("CONTRACT_NODE_URL", "").rstrip("/")

    if env_py and _wait_ready(env_py, timeout=3.0):
        urls["python"] = env_py
    else:
        py_port = _find_free_port()
        py_url = f"http://127.0.0.1:{py_port}"
        py_proc = subprocess.Popen(
            [sys.executable, "-m", "uvicorn", "server:app", "--host", "127.0.0.1", "--port", str(py_port)],
            cwd=str(BACKEND_DIR),
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
        )
        procs.append(py_proc)
        assert _wait_ready(py_url, timeout=30.0), "Python FastAPI backend failed to start"
        urls["python"] = py_url

    if env_node and _wait_ready(env_node, timeout=3.0):
        urls["node"] = env_node
    else:
        node_port = _find_free_port()
        node_url = f"http://127.0.0.1:{node_port}"
        node_env = {**os.environ, "PORT": str(node_port)}
        node_proc = subprocess.Popen(
            ["node", "server.js"],
            cwd=str(NODE_DIR),
            env=node_env,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
        )
        procs.append(node_proc)
        assert _wait_ready(node_url, timeout=30.0), "Node.js Express backend failed to start"
        urls["node"] = node_url

    try:
        yield urls
    finally:
        for proc in procs:
            proc.terminate()
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                proc.kill()


def test_healthz_contract(backends: Dict[str, str]) -> None:
    shapes = {}
    for name, base in backends.items():
        r = requests.get(f"{base}/healthz", timeout=10)
        assert r.status_code == 200, f"[{name}] /healthz status={r.status_code}"
        body = r.json()
        keys = set(body.keys())
        assert keys == {"status", "service", "time"}, f"[{name}] /healthz keys={keys}"
        assert body["status"] == "ok"
        shapes[name] = keys
    assert shapes["python"] == shapes["node"]


def test_properties_contract(backends: Dict[str, str]) -> None:
    shapes = {}
    detail_shapes = {}
    sample_slug = None
    for name, base in backends.items():
        r = requests.get(f"{base}/api/properties", timeout=15)
        assert r.status_code == 200, f"[{name}] /api/properties status={r.status_code}"
        data = r.json()
        assert isinstance(data, list) and len(data) > 0, f"[{name}] expected non-empty list"

        first = data[0]
        keys = set(first.keys())
        assert keys == EXPECTED_PROPERTY_KEYS, f"[{name}] property key mismatch: diff={keys ^ EXPECTED_PROPERTY_KEYS}"
        assert isinstance(first["id"], str) and first["id"]
        assert isinstance(first["slug"], str)
        assert isinstance(first["project_name"], str)
        assert isinstance(first["images"], list)
        assert isinstance(first["amenities"], list)
        assert isinstance(first["is_featured"], bool)
        assert first["starting_price"] is None or isinstance(first["starting_price"], (int, float))
        shapes[name] = keys

        sample_slug = sample_slug or first.get("slug") or first["id"]
        detail_res = requests.get(f"{base}/api/properties/{sample_slug}", timeout=15)
        assert detail_res.status_code == 200, f"[{name}] /api/properties/{sample_slug} status={detail_res.status_code}"
        detail_keys = set(detail_res.json().keys())
        assert detail_keys == EXPECTED_PROPERTY_KEYS
        detail_shapes[name] = detail_keys

        missing_res = requests.get(f"{base}/api/properties/nonexistent-contract-slug-xyz", timeout=15)
        assert missing_res.status_code == 404
        assert set(missing_res.json().keys()) == {"detail"}

    assert shapes["python"] == shapes["node"]
    assert detail_shapes["python"] == detail_shapes["node"]


def test_blogs_contract(backends: Dict[str, str]) -> None:
    shapes = {}
    detail_shapes = {}
    sample_slug = None
    for name, base in backends.items():
        r = requests.get(f"{base}/api/blogs", timeout=15)
        assert r.status_code == 200, f"[{name}] /api/blogs status={r.status_code}"
        data = r.json()
        assert isinstance(data, list) and len(data) > 0, f"[{name}] expected non-empty list"

        first = data[0]
        keys = set(first.keys())
        assert keys == EXPECTED_BLOG_SUMMARY_KEYS, f"[{name}] blog key mismatch: diff={keys ^ EXPECTED_BLOG_SUMMARY_KEYS}"
        assert isinstance(first["id"], str) and first["id"]
        assert isinstance(first["title"], str)
        assert isinstance(first["slug"], str)
        assert "body" not in first, f"[{name}] summary endpoint should omit full body"
        shapes[name] = keys

        sample_slug = sample_slug or first["slug"]
        detail_res = requests.get(f"{base}/api/blogs/{sample_slug}", timeout=15)
        assert detail_res.status_code == 200, f"[{name}] /api/blogs/{sample_slug} status={detail_res.status_code}"
        detail_keys = set(detail_res.json().keys())
        assert detail_keys == EXPECTED_BLOG_DETAIL_KEYS, f"[{name}] blog detail keys mismatch: {detail_keys ^ EXPECTED_BLOG_DETAIL_KEYS}"
        detail_shapes[name] = detail_keys

        missing_res = requests.get(f"{base}/api/blogs/nonexistent-contract-slug-xyz", timeout=15)
        assert missing_res.status_code == 404
        assert set(missing_res.json().keys()) == {"detail"}

    assert shapes["python"] == shapes["node"]
    assert detail_shapes["python"] == detail_shapes["node"]


def test_property_lead_contract(backends: Dict[str, str]) -> None:
    created_ids: list[str] = []
    shapes = {}
    err_shapes = {}
    payload = {
        "name": "Contract Test User",
        "phone": "+919999999999",
        "email": "contract-test@astitva.com",
        "propertyId": "6b1283eeea45510dd3e65ae1",
        "propertyName": "Mirania Evara",
        "location": "EM Bypass",
        "leadType": "Contract Test Enquiry",
        "message": "Automated contract test verification",
        "source": "contract-test",
    }

    try:
        for name, base in backends.items():
            # Validation error check: missing phone
            bad = requests.post(f"{base}/api/leads/property", json={"name": "No Phone"}, timeout=15)
            assert bad.status_code in (400, 422), f"[{name}] invalid lead status={bad.status_code}"
            assert bad.status_code == 422, f"[{name}] expected 422 on missing phone, got {bad.status_code}"
            bad_body = bad.json()
            assert set(bad_body.keys()) == {"detail"}
            err_shapes[name] = set(bad_body.keys())

            # Valid submission
            r = requests.post(f"{base}/api/leads/property", json=payload, timeout=15)
            assert r.status_code == 201, f"[{name}] /api/leads/property status={r.status_code} body={r.text}"
            body = r.json()
            keys = set(body.keys())
            assert keys == {"id", "ok", "leadType"}, f"[{name}] unexpected lead keys: {keys}"
            assert isinstance(body["id"], str) and body["id"]
            assert body["ok"] is True
            assert body["leadType"] == "Contract Test Enquiry"
            created_ids.append(body["id"])
            shapes[name] = keys

        assert err_shapes["python"] == err_shapes["node"]
        assert shapes["python"] == shapes["node"]
    finally:
        _cleanup_test_leads(created_ids)


def test_auth_login_contract(backends: Dict[str, str]) -> None:
    top_shapes = {}
    user_shapes = {}
    err_shapes = {}

    for name, base in backends.items():
        # Valid login (HttpOnly cookie session, no token in JSON body)
        r = requests.post(
            f"{base}/api/auth/login",
            json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD},
            timeout=15,
        )
        assert r.status_code == 200, f"[{name}] valid login status={r.status_code} body={r.text}"
        body = r.json()
        assert set(body.keys()) == {"user"}, f"[{name}] login keys={set(body.keys())}"
        assert "access_token" not in body, f"[{name}] login must not expose access_token in JSON body"
        assert isinstance(body["user"], dict)
        assert set(body["user"].keys()) == {"id", "email", "name", "role", "must_change_password"}
        assert body["user"]["role"] == "admin"
        assert r.cookies.get("access_token"), f"[{name}] missing HttpOnly access_token cookie"
        top_shapes[name] = set(body.keys())
        user_shapes[name] = set(body["user"].keys())

        # Invalid login
        bad = requests.post(
            f"{base}/api/auth/login",
            json={"email": "nonexistent-contract-test@astitva.com", "password": "wrong-password"},
            timeout=15,
        )
        assert bad.status_code == 401, f"[{name}] invalid login status={bad.status_code}"
        bad_body = bad.json()
        assert set(bad_body.keys()) == {"detail"}
        err_shapes[name] = set(bad_body.keys())

    assert top_shapes["python"] == top_shapes["node"]
    assert user_shapes["python"] == user_shapes["node"]
    assert err_shapes["python"] == err_shapes["node"]


def test_sitemap_xml_contract(backends: Dict[str, str]) -> None:
    child_tag_shapes = {}
    for name, base in backends.items():
        r = requests.get(f"{base}/api/sitemap.xml", timeout=20)
        assert r.status_code == 200, f"[{name}] /api/sitemap.xml status={r.status_code}"
        assert "xml" in r.headers.get("Content-Type", "").lower()

        root = ET.fromstring(r.text)
        assert root.tag.endswith("urlset"), f"[{name}] unexpected root tag: {root.tag}"

        urls = list(root)
        assert len(urls) > 20, f"[{name}] expected >20 sitemap URLs"

        sample_tags = {child.tag.split("}")[-1] for child in urls[0]}
        assert sample_tags == {"loc", "lastmod", "changefreq", "priority"}
        child_tag_shapes[name] = sample_tags

        locs = [el.text or "" for el in root.iter() if el.tag.endswith("loc")]
        assert "https://astittva.in/" in locs
        assert not any("https-astittva-in-" in loc for loc in locs), f"[{name}] stale broken blog slug in sitemap"
        assert any(
            re.search(r"/properties/(?![0-9a-fA-F]{24}$)[a-z0-9-]+$", loc) for loc in locs
        ), f"[{name}] missing slugged property URL"

    assert child_tag_shapes["python"] == child_tag_shapes["node"]

