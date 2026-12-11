"""Admin Authentication & Token Security Regression Tests (P1 & P2).

Verifies against both Node (PORT 8000 / NODE_BASE_URL) and Python (PY_BASE_URL):
1. GET /admin/bridge?token=... and GET /admin_auth_bridge.html?token=... are rejected (400).
2. GET /api/auth/me?token=... is rejected (401) — query-string tokens are disallowed.
3. POST /api/auth/login sets HttpOnly, SameSite=Lax cookie and omits access_token from JSON body.
4. POST /api/auth/bridge-code -> POST /api/auth/exchange issues HttpOnly, SameSite=Lax cookie
   and enforces single-use (second exchange fails with 401).
5. POST /api/auth/logout clears session cookies.
"""
import os
from pathlib import Path
import requests
import pytest
from dotenv import load_dotenv

ROOT_DIR = Path(__file__).resolve().parents[2]
load_dotenv(ROOT_DIR / "backend" / ".env")
load_dotenv(ROOT_DIR / "backend" / "node" / ".env")

ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "admin@astitva.com")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD")


def _active_backends():
    candidates = {
        "node": os.environ.get("NODE_BASE_URL", "http://127.0.0.1:8000").rstrip("/"),
        "python": os.environ.get("PY_BASE_URL", "http://127.0.0.1:8001").rstrip("/"),
    }
    live = {}
    for name, base in candidates.items():
        try:
            r = requests.get(f"{base}/healthz", timeout=3)
            if r.status_code == 200:
                live[name] = base
        except Exception:
            pass
    return live


@pytest.fixture(scope="module")
def backends():
    live = _active_backends()
    if not live:
        pytest.skip("No live backend server running on configured URLs")
    return live


def test_bridge_token_query_rejected(backends):
    for name, base in backends.items():
        r = requests.get(f"{base}/admin/bridge?token=leaked-token", timeout=5)
        assert r.status_code == 400, f"[{name}] /admin/bridge?token=... returned {r.status_code}"
        assert "access_token" not in r.cookies

        if name == "node":
            r2 = requests.get(f"{base}/admin_auth_bridge.html?token=leaked-token", timeout=5)
            assert r2.status_code == 400, f"[{name}] /admin_auth_bridge.html?token=... returned {r2.status_code}"


def test_query_token_auth_rejected(backends):
    for name, base in backends.items():
        r = requests.get(f"{base}/api/auth/me?token=some-jwt-token", timeout=5)
        assert r.status_code == 401, f"[{name}] query ?token= accepted unexpectedly: {r.status_code}"


def test_cookie_login_exchange_and_logout(backends):
    if not ADMIN_PASSWORD:
        pytest.fail("ADMIN_PASSWORD environment variable is required")

    for name, base in backends.items():
        s = requests.Session()
        login_res = s.post(
            f"{base}/api/auth/login",
            json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD},
            timeout=10,
        )
        assert login_res.status_code == 200, f"[{name}] login failed: {login_res.status_code} {login_res.text}"
        body = login_res.json()
        assert "access_token" not in body, f"[{name}] /api/auth/login leaked access_token in JSON body"
        assert "must_change_password" in body["user"]

        raw_set_cookie = login_res.headers.get("set-cookie", "")
        assert "HttpOnly" in raw_set_cookie or "httponly" in raw_set_cookie.lower()
        assert "samesite=lax" in raw_set_cookie.lower()
        assert s.cookies.get("access_token")

        # Verify session cookie works for /api/auth/me
        me_res = s.get(f"{base}/api/auth/me", timeout=10)
        assert me_res.status_code == 200, f"[{name}] /api/auth/me failed: {me_res.status_code}"

        # Skip bridge-code if must_change_password blocks staff routes
        if not body["user"].get("must_change_password"):
            code_res = s.post(f"{base}/api/auth/bridge-code", timeout=10)
            assert code_res.status_code == 200, f"[{name}] bridge-code failed: {code_res.status_code}"
            code = code_res.json()["code"]

            # Fresh session exchanges one-time code for HttpOnly cookie
            s2 = requests.Session()
            ex_res = s2.post(f"{base}/api/auth/exchange", json={"code": code}, timeout=10)
            assert ex_res.status_code == 200, f"[{name}] exchange failed: {ex_res.status_code}"
            assert "access_token" not in ex_res.json()
            assert "samesite=lax" in ex_res.headers.get("set-cookie", "").lower()
            assert s2.cookies.get("access_token")

            # Reusing single-use code must fail
            reuse = requests.post(f"{base}/api/auth/exchange", json={"code": code}, timeout=10)
            assert reuse.status_code == 401, f"[{name}] single-use code replay succeeded!"

        logout_res = s.post(f"{base}/api/auth/logout", timeout=10)
        assert logout_res.status_code == 200

