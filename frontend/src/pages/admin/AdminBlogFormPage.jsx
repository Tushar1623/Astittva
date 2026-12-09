import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import api, {
  formatApiErrorDetail,
  isGoogleDriveImage,
  driveImageUrl,
  driveProxyUrl,
  getGoogleDriveFileId,
} from "@/lib/api";
import {
  ArrowLeft,
  X,
  Eye,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { sanitizeBlogHtml } from "@/lib/sanitize";
import { resolveBlogImage, pickBlogFallback } from "@/lib/blogImages";
import AdminHeader from "@/components/admin/AdminHeader";

const empty = {
  title: "",
  slug: "",
  featured_image: "",
  short_description: "",
  body: "",
  seo_title: "",
  seo_description: "",
  seo_keywords: "",
  status: "draft",
  publish_date: "",
  author: "Astittva Editorial",
};

const BLOG_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function slugify(s) {
  return (s || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

function validateBlogSlug(rawSlug) {
  const trimmed = (rawSlug || "").trim();
  if (!trimmed) {
    return "Slug is required. Use lowercase ASCII letters, numbers, and hyphens only.";
  }
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith("http") ||
    trimmed.includes("://") ||
    trimmed.includes(".") ||
    trimmed.includes("/")
  ) {
    return "Invalid slug: must not be a URL, start with 'http', or contain '://', '.', or '/'.";
  }
  if (!BLOG_SLUG_REGEX.test(trimmed)) {
    return "Invalid slug: use lowercase ASCII letters, numbers, and single hyphens only (e.g. 'luxury-flats-rajarhat-new-town').";
  }
  if (trimmed.length > 120) {
    return "Invalid slug: must be 120 characters or fewer.";
  }
  return null;
}

export default function AdminBlogFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [driveImageUrlInput, setDriveImageUrlInput] = useState("");
  const [preview, setPreview] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [imageRetryCount, setImageRetryCount] = useState(0);

  useEffect(() => {
    if (isEdit) {
      api
        .get(`/admin/blogs/${id}`)
        .then(({ data }) => {
          setForm({ ...empty, ...data });
          if (data?.featured_image) {
            setDriveImageUrlInput(data.featured_image);
          }
          setSlugTouched(true); // don't auto-overwrite existing slug
        })
        .catch(() => toast.error("Failed to load blog"))
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const onTitleChange = (v) => {
    set("title", v);
    if (!slugTouched) set("slug", slugify(v));
  };

  const handleDriveUrlChange = (val) => {
    setDriveImageUrlInput(val);
    const trimmed = val.trim();
    const detectedId = getGoogleDriveFileId(trimmed);
    if (detectedId) {
      set("featured_image", trimmed);
      setImageError(false);
      setImageLoading(true);
      setImageRetryCount(0);
    } else if (!trimmed) {
      set("featured_image", "");
      setImageError(false);
      setImageLoading(false);
      setImageRetryCount(0);
    }
  };

  const applyDriveImage = () => {
    const url = (driveImageUrlInput || form.featured_image || "").trim();
    if (!url) {
      toast.error("Please paste a Google Drive image link");
      return;
    }
    const detectedId = getGoogleDriveFileId(url);
    if (!detectedId) {
      toast.error(
        "Invalid Google Drive link. Please enter a full link with file ID (e.g. https://drive.google.com/file/d/...)"
      );
      return;
    }
    set("featured_image", url);
    setDriveImageUrlInput(url);
    setImageError(false);
    setImageLoading(true);
    setImageRetryCount(0);
    toast.success("Google Drive image linked");
  };

  const removeImage = () => {
    set("featured_image", "");
    setDriveImageUrlInput("");
    setImageError(false);
    setImageLoading(false);
    setImageRetryCount(0);
  };

  const submit = async (e, overrideStatus) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Title is required");
      return;
    }
    if (!form.body.trim()) {
      toast.error("Body is required");
      return;
    }
    const effectiveSlug = form.slug.trim() ? form.slug.trim() : slugify(form.title);
    const slugValidationErr = validateBlogSlug(effectiveSlug);
    if (slugValidationErr) {
      toast.error(slugValidationErr);
      return;
    }
    setSaving(true);
    const finalFeaturedImage = (driveImageUrlInput.trim() || form.featured_image || "").trim();
    const payload = { ...form, slug: effectiveSlug, featured_image: finalFeaturedImage };
    if (overrideStatus) payload.status = overrideStatus;
    try {
      if (isEdit) {
        await api.put(`/admin/blogs/${id}`, payload);
        toast.success("Blog updated");
      } else {
        await api.post("/admin/blogs", payload);
        toast.success("Blog created");
      }
      navigate("/admin/blogs");
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="text-white/50 text-center py-16 tracking-[0.3em] uppercase text-xs">
        Loading...
      </div>
    );
  }

  const currentImageUrl = (driveImageUrlInput || form.featured_image || "").trim();
  const driveId = getGoogleDriveFileId(currentImageUrl);
  const isDirectImage =
    (currentImageUrl.startsWith("http://") ||
      currentImageUrl.startsWith("https://") ||
      currentImageUrl.startsWith("/")) &&
    !currentImageUrl.includes("drive.google.com") &&
    !currentImageUrl.includes("docs.google.com");
  const hasIncompleteDriveUrl = currentImageUrl.includes("drive.google.com") && !driveId;

  // Direct Google CDN for instantaneous, high-speed preview with proxy retry fallback
  const imgSrc = driveId
    ? imageRetryCount > 0
      ? driveProxyUrl(driveId, 800)
      : driveImageUrl(driveId, 800)
    : isDirectImage
      ? currentImageUrl
      : "";

  const effectiveSlug = form.slug.trim() ? form.slug.trim() : slugify(form.title);
  const slugError =
    form.slug.trim() || slugTouched ? validateBlogSlug(form.slug) : null;

  return (
    <div data-testid="admin-blog-form-page" className="space-y-8">
      <AdminHeader
        category="Editorial"
        title={isEdit ? form.title || "Edit Blog" : "Create New Blog"}
        subtitle="Author luxury real estate articles, market insights, and investment guides with SEO metadata."
        actions={[
          {
            label: "Back to Blogs",
            icon: ArrowLeft,
            to: "/admin/blogs",
            variant: "outline",
          },
          {
            label: preview ? "Hide Preview" : "Preview Body",
            icon: Eye,
            variant: "outline",
            onClick: () => setPreview((p) => !p),
          },
        ]}
      />

      <form onSubmit={(e) => submit(e)} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* MAIN COLUMN */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <label className="input-label">Title *</label>
            <input
              data-testid="blog-title-input"
              className="input-filled"
              value={form.title}
              onChange={(e) => onTitleChange(e.target.value)}
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="input-label mb-0">Slug (URL) *</label>
              {slugTouched && form.title.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    setSlugTouched(false);
                    set("slug", slugify(form.title));
                  }}
                  className="inline-flex items-center gap-1 text-[11px] text-[var(--admin-accent)] hover:underline"
                >
                  <RefreshCw className="w-3 h-3" /> Auto-generate from title
                </button>
              )}
            </div>
            <input
              data-testid="blog-slug-input"
              className={`input-filled font-mono text-sm ${slugError ? "border-rose-500 focus:border-rose-500" : ""
                }`}
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true);
                set("slug", e.target.value);
              }}
              placeholder="auto-generated-from-title"
              aria-invalid={Boolean(slugError)}
            />
            {slugError ? (
              <p
                data-testid="blog-slug-error"
                className="text-rose-500 text-xs mt-1.5 flex items-center gap-1.5"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{slugError}</span>
              </p>
            ) : (
              <p className="text-[var(--admin-text-muted)] text-xs mt-1.5 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>
                  Live URL preview:{" "}
                  <span className="text-[var(--admin-accent)] font-mono">
                    https://astittva.in/blogs/{effectiveSlug || "…"}
                  </span>
                </span>
              </p>
            )}
          </div>

          <div>
            <label className="input-label">Short Description</label>
            <textarea
              data-testid="blog-short-desc-input"
              className="input-filled min-h-[80px]"
              rows={3}
              value={form.short_description}
              onChange={(e) => set("short_description", e.target.value)}
              placeholder="1-2 sentence teaser shown on the blogs list page."
            />
          </div>

          <div>
            <label className="input-label">Body (Rich Text · HTML supported) *</label>
            <textarea
              data-testid="blog-body-input"
              className="input-filled min-h-[400px] font-mono text-sm leading-[1.55]"
              rows={20}
              value={form.body}
              onChange={(e) => set("body", e.target.value)}
              placeholder={
                'Write with HTML: <h2>Section</h2>, <p>Paragraph…</p>, <strong>bold</strong>, <em>italic</em>, <a href="…">link</a>, <ul><li>…</li></ul>, <blockquote>…</blockquote>, <img src="…" alt="…" />'
              }
            />
            <p className="text-[var(--admin-text-muted)] text-xs mt-1.5">
              Supports HTML: h2, h3, p, strong, em, a, ul/ol, blockquote, img.
            </p>
          </div>

          {preview && (
            <div
              data-testid="blog-body-preview"
              className="border border-[var(--admin-border)] rounded-[8px] p-6 bg-white blog-prose text-[#1C1C1C]"
              dangerouslySetInnerHTML={{ __html: sanitizeBlogHtml(form.body) || "<em>Nothing to preview yet.</em>" }}
            />
          )}

          {/* SEO */}
          <div className="admin-card rounded-[8px] p-6 space-y-5">
            <div className="overline text-[var(--admin-accent)] font-semibold tracking-wider text-xs">SEO Metadata</div>
            <div>
              <label className="input-label">SEO Title</label>
              <input
                data-testid="blog-seo-title-input"
                className="input-filled"
                value={form.seo_title}
                onChange={(e) => set("seo_title", e.target.value)}
                placeholder="Defaults to blog title"
              />
            </div>
            <div>
              <label className="input-label">SEO Description</label>
              <textarea
                data-testid="blog-seo-desc-input"
                className="input-filled min-h-[70px]"
                rows={2}
                value={form.seo_description}
                onChange={(e) => set("seo_description", e.target.value)}
                placeholder="~150-160 characters. Defaults to short description."
              />
            </div>
            <div>
              <label className="input-label">SEO Keywords</label>
              <input
                data-testid="blog-seo-keywords-input"
                className="input-filled"
                value={form.seo_keywords}
                onChange={(e) => set("seo_keywords", e.target.value)}
                placeholder="comma, separated, keywords"
              />
            </div>
          </div>
        </div>

        {/* SIDEBAR */}
        <aside className="space-y-6">
          <div className="admin-card rounded-[8px] p-6 space-y-4">
            <div className="overline text-[var(--admin-accent)] font-semibold tracking-wider text-xs">Publishing</div>
            <div>
              <label className="input-label">Status</label>
              <select
                data-testid="blog-status-select"
                className="input-filled"
                value={form.status}
                onChange={(e) => set("status", e.target.value)}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
            <div>
              <label className="input-label">Publish Date</label>
              <input
                data-testid="blog-publish-date-input"
                type="date"
                className="input-filled"
                value={(form.publish_date || "").slice(0, 10)}
                onChange={(e) => set("publish_date", e.target.value)}
              />
              <p className="text-[var(--admin-text-muted)] text-xs mt-1.5">
                Auto-set to today when publishing (leave empty).
              </p>
            </div>
            <div>
              <label className="input-label">Author</label>
              <input
                data-testid="blog-author-input"
                className="input-filled"
                value={form.author}
                onChange={(e) => set("author", e.target.value)}
              />
            </div>
          </div>

          <div className="admin-card rounded-[8px] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="overline text-[var(--admin-accent)] font-semibold tracking-wider text-xs">Featured Image</div>
              {imgSrc && (
                <button
                  type="button"
                  onClick={removeImage}
                  data-testid="remove-featured-image"
                  className="text-[10px] uppercase tracking-wider text-rose-500 hover:text-rose-400 font-semibold transition"
                >
                  Remove
                </button>
              )}
            </div>

            {imgSrc ? (
              <div className="space-y-2">
                <div className="relative overflow-hidden rounded-[4px] border border-[var(--admin-border)] bg-[var(--admin-surface-muted)] min-h-[140px]">
                  {imageLoading && (
                    <div className="absolute inset-0 bg-[var(--admin-surface)]/80 backdrop-blur-sm flex flex-col items-center justify-center gap-2 z-10">
                      <Loader2 className="w-5 h-5 text-[var(--admin-accent)] animate-spin" />
                      <span className="text-[11px] text-[var(--admin-text-secondary)] uppercase tracking-widest font-medium">
                        Fetching image…
                      </span>
                    </div>
                  )}

                  {!imageError ? (
                    <div className="relative">
                      <img
                        key={`${imgSrc}-${imageRetryCount}`}
                        src={imgSrc}
                        alt="Featured"
                        className="w-full aspect-[16/10] object-cover"
                        onLoad={() => {
                          setImageLoading(false);
                          setImageError(false);
                        }}
                        onError={() => {
                          if (imageRetryCount === 0 && driveId) {
                            setImageRetryCount(1);
                          } else {
                            setImageLoading(false);
                            setImageError(true);
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute top-2 right-2 bg-black/70 hover:bg-rose-500 text-white p-1.5 transition rounded z-20"
                        title="Remove image"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="p-5 text-center bg-rose-500/10 border border-rose-500/30 rounded flex flex-col items-center justify-center gap-2">
                      <AlertCircle className="w-6 h-6 text-rose-500" />
                      <div className="text-xs text-rose-600 dark:text-rose-300 font-medium">
                        Could not load image from Google Drive
                      </div>
                      <p className="text-[11px] text-[var(--admin-text-muted)] max-w-xs leading-relaxed">
                        Please check Google Drive sharing: Open Drive &rarr; Share &rarr; General access &rarr; set to <strong>Anyone with the link &rarr; Viewer</strong>.
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <a
                          href={currentImageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-admin-secondary text-[11px] py-1 px-3 inline-flex items-center gap-1"
                        >
                          Check Permissions <ExternalLink className="w-3 h-3" />
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            setImageError(false);
                            setImageLoading(true);
                            setImageRetryCount((c) => c + 1);
                          }}
                          className="btn-admin-primary text-[11px] py-1 px-3 inline-flex items-center gap-1"
                        >
                          <RefreshCw className="w-3 h-3" /> Retry
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {!imageLoading && !imageError && driveId && (
                  <div className="flex items-center gap-1.5 text-emerald-500 text-xs font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Live Google Drive preview loaded</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="border border-dashed border-[var(--admin-border)] p-6 text-center text-[var(--admin-text-muted)] text-xs tracking-[0.25em] uppercase rounded-[4px] bg-[var(--admin-surface-muted)]">
                No featured image attached
              </div>
            )}

            <div>
              <label className="input-label">Google Drive Image Link</label>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    data-testid="blog-drive-image-input"
                    className="input-filled text-xs font-mono flex-1"
                    placeholder="https://drive.google.com/file/d/.../view"
                    value={driveImageUrlInput || form.featured_image || ""}
                    onChange={(e) => handleDriveUrlChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        applyDriveImage();
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={applyDriveImage}
                    className="btn-admin-secondary px-3 py-1.5 text-xs whitespace-nowrap"
                    title="Apply image link"
                  >
                    Preview
                  </button>
                </div>

                {hasIncompleteDriveUrl && (
                  <p className="text-[11px] text-amber-500 font-medium">
                    Incomplete link. Please paste the full Google Drive link (file ID must be 20+ characters).
                  </p>
                )}

                {(driveImageUrlInput || form.featured_image) && (
                  <div className="flex items-center justify-between text-[11px] text-[var(--admin-text-secondary)] pt-1">
                    <span className="truncate max-w-[220px] text-[var(--admin-accent)]">
                      Linked: {driveImageUrlInput || form.featured_image}
                    </span>
                    <button
                      type="button"
                      onClick={removeImage}
                      className="text-rose-500 hover:text-rose-400 font-medium ml-2"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>
              <p className="text-[10px] text-[var(--admin-text-muted)] mt-2">
                Before adding the image, open Google Drive &rarr; Share &rarr; General access &rarr; Anyone with the link &rarr; Viewer.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <button
              type="submit"
              disabled={saving || Boolean(slugError)}
              data-testid="save-blog-btn"
              className="btn-admin-primary w-full justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Saving…
                </>
              ) : isEdit ? (
                "Save Changes"
              ) : (
                "Save as Draft"
              )}
            </button>
            <button
              type="button"
              onClick={(e) => submit(e, "published")}
              disabled={saving || Boolean(slugError)}
              data-testid="publish-blog-btn"
              className="btn-admin-secondary w-full justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isEdit ? "Save & Publish" : "Publish Now"}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
