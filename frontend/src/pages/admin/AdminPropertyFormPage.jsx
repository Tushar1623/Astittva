import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import api, { formatApiErrorDetail, isGoogleDriveImage, driveImageUrl, driveDirectFallbackUrl, fileUrl } from "@/lib/api";
import { ArrowLeft, X, Save, FileText, ExternalLink, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import AdminHeader from "@/components/admin/AdminHeader";

function extractDriveFileId(url) {
  if (typeof url !== "string") return null;
  const raw = url.trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    const host = parsed.hostname.toLowerCase();
    if (parsed.protocol !== "https:" || (host !== "drive.google.com" && host !== "docs.google.com")) {
      return null;
    }
    const m =
      parsed.pathname.match(/\/file\/d\/([A-Za-z0-9_-]{10,})/) ||
      parsed.pathname.match(/\/d\/([A-Za-z0-9_-]{10,})/);
    if (m) return m[1];
    const idParam = (parsed.searchParams.get("id") || "").trim();
    if (/^[A-Za-z0-9_-]{10,}$/.test(idParam)) return idParam;
  } catch {
    return null;
  }
  return null;
}

const emptyProperty = {
  project_name: "",
  builder: "",
  location: "",
  city: "New Town",
  starting_price: "",
  price_label: "",
  property_type: "Residential",
  property_category: "Luxury",
  description: "",
  images: [],
  rera_number: "",
  possession_date: "",
  google_maps_url: "",
  bedrooms: "",
  area_sqft: "",
  amenities: [],
  brochure_url: "",
  has_brochure: false,
  status: "draft",
  availability: "Under Construction",
  is_featured: false,
};

export default function AdminPropertyFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [form, setForm] = useState(emptyProperty);
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [amenityInput, setAmenityInput] = useState("");
  const [driveInputUrl, setDriveInputUrl] = useState("");

  useEffect(() => {
    if (isEdit) {
      setLoading(true);
      setLoadError(null);
      // Try admin endpoint first; fall back to public property endpoint if needed
      api.get(`/admin/properties/${id}`)
        .catch(() => api.get(`/properties/${id}`))
        .then(({ data }) => {
          if (data && typeof data === "object") {
            setForm({
              ...emptyProperty,
              ...data,
              starting_price: data.starting_price ?? "",
              images: Array.isArray(data.images) ? data.images : [],
              amenities: Array.isArray(data.amenities) ? data.amenities : [],
              brochure_url: data.brochure_url || "",
              has_brochure: Boolean(data.has_brochure),
            });
          } else {
            throw new Error("Invalid data format received");
          }
        })
        .catch((err) => {
          console.error("Failed to load property:", err);
          setLoadError("Failed to load property details. Please try again.");
          toast.error("Failed to load property");
        })
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const removeImage = (path) => {
    setForm((f) => ({ ...f, images: (f.images || []).filter((p) => p !== path) }));
  };

  const addDriveImage = () => {
    const raw = driveInputUrl.trim();
    if (!raw) {
      toast.error("Paste a Google Drive image link");
      return;
    }
    // Support multiple URLs pasted at once (comma, semicolon, or newline separated)
    const candidates = raw.split(/[\n,;]+/).map((s) => s.trim().replace(/^[<"']+|[>"']+$/g, "")).filter(Boolean);
    const newUrls = [];
    for (const u of candidates) {
      if (isGoogleDriveImage(u) || u.startsWith("http")) {
        newUrls.push(u);
      } else {
        toast.error(`Invalid link: ${u.slice(0, 45)}`);
      }
    }
    if (newUrls.length > 0) {
      setForm((f) => {
        const existing = f.images || [];
        const combined = [...existing];
        newUrls.forEach((url) => {
          if (!combined.includes(url)) combined.push(url);
        });
        return { ...f, images: combined };
      });
      setDriveInputUrl("");
      toast.success(`${newUrls.length} image link(s) added`);
    }
  };

  const addAmenity = () => {
    const v = amenityInput.trim();
    if (!v) return;
    if (form.amenities.includes(v)) { setAmenityInput(""); return; }
    setForm((f) => ({ ...f, amenities: [...f.amenities, v] }));
    setAmenityInput("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);

    // Auto-include any link currently in the input field even if "+ Add Drive Image" wasn't clicked
    let finalImages = Array.isArray(form.images) ? [...form.images] : [];
    const pending = driveInputUrl.trim();
    if (pending) {
      const candidates = pending.split(/[\n,;]+/).map((s) => s.trim().replace(/^[<"']+|[>"']+$/g, "")).filter(Boolean);
      candidates.forEach((u) => {
        if (!finalImages.includes(u) && (isGoogleDriveImage(u) || u.startsWith("http"))) {
          finalImages.push(u);
        }
      });
    }

    const trimmedBrochure = (form.brochure_url || "").trim();
    if (trimmedBrochure && !extractDriveFileId(trimmedBrochure)) {
      setSaving(false);
      toast.error("Please enter a valid Google Drive PDF URL (https://drive.google.com/file/d/...).");
      return;
    }

    const payload = {
      ...form,
      images: finalImages,
      starting_price: form.starting_price === "" ? null : Number(form.starting_price),
      brochure_url: trimmedBrochure || null,
      has_brochure: Boolean(trimmedBrochure && form.has_brochure),
    };
    try {
      if (isEdit) {
        await api.put(`/admin/properties/${id}`, payload);
        toast.success("Property updated");
      } else {
        await api.post("/admin/properties", payload);
        toast.success("Property created");
      }
      navigate("/admin/properties");
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center space-y-4">
        <div className="w-8 h-8 border-2 border-[var(--admin-border)] border-t-[var(--admin-accent)] rounded-full animate-spin" />
        <div className="text-[var(--admin-accent)] text-xs tracking-[0.3em] uppercase">Loading Property Details...</div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="py-24 text-center space-y-4">
        <p className="text-rose-500 text-sm font-medium">{loadError}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="btn-admin-secondary text-xs tracking-[0.2em] uppercase px-4 py-2"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div data-testid="admin-property-form" className="space-y-8 max-w-5xl">
      <AdminHeader
        category="Property Portfolio"
        title={isEdit ? form.project_name || "Edit Property" : "Add New Property"}
        subtitle="Configure real estate development details, pricing, Google Drive imagery, and RERA compliance."
        actions={[
          {
            label: "Back to Properties",
            icon: ArrowLeft,
            to: "/admin/properties",
            variant: "outline",
          },
        ]}
      />

      <form onSubmit={submit} className="space-y-8">
        {/* Basic */}
        <section className="admin-card rounded-[8px] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 pb-3 border-b border-[var(--admin-border-subtle)]">
            <div className="w-2 h-2 rounded-full bg-[var(--admin-accent)]" />
            <h2 className="text-sm font-semibold tracking-wider uppercase text-[var(--admin-text-primary)]">
              1. Basic Project Details
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="input-label">Project Name *</label>
              <input required data-testid="form-project-name" className="input-filled" value={form.project_name} onChange={(e) => set("project_name", e.target.value)} />
            </div>
            <div>
              <label className="input-label">Builder</label>
              <input data-testid="form-builder" className="input-filled" value={form.builder} onChange={(e) => set("builder", e.target.value)} />
            </div>
            <div>
              <label className="input-label">Location *</label>
              <input required data-testid="form-location" className="input-filled" value={form.location} onChange={(e) => set("location", e.target.value)} placeholder="e.g. Action Area II" />
            </div>
            <div>
              <label className="input-label">City *</label>
              <select required data-testid="form-city" className="input-filled" value={form.city} onChange={(e) => set("city", e.target.value)}>
                <option>New Town</option>
                <option>Rajarhat</option>
                <option>Kolkata</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="input-label">Property Type *</label>
              <select required data-testid="form-type" className="input-filled" value={form.property_type} onChange={(e) => set("property_type", e.target.value)}>
                <option>Residential</option>
                <option>Commercial</option>
                <option>Retail</option>
                <option>Office Space</option>
                <option>Villa</option>
                <option>Apartment</option>
                <option>Penthouse</option>
                <option>Plot</option>
              </select>
            </div>
            <div>
              <label className="input-label">Property Category</label>
              <select data-testid="form-category" className="input-filled" value={form.property_category} onChange={(e) => set("property_category", e.target.value)}>
                <option>Luxury</option>
                <option>Ultra Luxury</option>
                <option>Investment</option>
                <option>Commercial</option>
                <option>Waterfront</option>
                <option>Golf Facing</option>
                <option>Smart Home</option>
              </select>
            </div>
            <div>
              <label className="input-label">Availability</label>
              <select data-testid="form-availability" className="input-filled" value={form.availability} onChange={(e) => set("availability", e.target.value)}>
                <option>Ready To Move</option>
                <option>Under Construction</option>
                <option>New Launch</option>
                <option>Possession Soon</option>
                <option>Sold Out</option>
              </select>
            </div>
            <div>
              <label className="input-label">Starting Price (₹)</label>
              <input type="number" data-testid="form-starting-price" className="input-filled" value={form.starting_price} onChange={(e) => set("starting_price", e.target.value)} />
            </div>
            <div>
              <label className="input-label">Price Label</label>
              <input data-testid="form-price-label" className="input-filled" value={form.price_label} onChange={(e) => set("price_label", e.target.value)} placeholder="e.g. ₹1.2 Cr onwards" />
            </div>
            <div className="md:col-span-2">
              <label className="input-label">Description *</label>
              <textarea required rows={5} data-testid="form-description" className="input-filled" value={form.description} onChange={(e) => set("description", e.target.value)} />
            </div>
          </div>
        </section>

          {/* Images */}
          <section className="admin-card rounded-[8px] p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--admin-border-subtle)]">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-[var(--admin-accent)]" />
                <h2 className="text-sm font-semibold tracking-wider uppercase text-[var(--admin-text-primary)]">
                  2. Project Imagery (Google Drive &amp; CDN)
                </h2>
              </div>
              {Array.isArray(form.images) && form.images.length > 0 && (
                <span className="text-[var(--admin-accent)] text-xs font-medium tracking-wider">
                  {form.images.length} Image{form.images.length !== 1 ? "s" : ""} Attached
                </span>
              )}
            </div>
            {(() => {
              const driveImages = (form.images || []).filter(
                (img) => typeof img === "string" && img.trim().length > 0 && !img.startsWith("astitva-realestate")
              );
              return (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
                    {driveImages.map((path) => (
                      <div key={path} className="relative group border border-[var(--admin-border)] bg-[var(--admin-surface-muted)] flex flex-col overflow-hidden rounded-[4px]">
                        <div className="aspect-[4/3] w-full overflow-hidden relative">
                          <img
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            src={isGoogleDriveImage(path) ? driveImageUrl(path, 400) : fileUrl(path, 400)}
                            alt={form.project_name ? `${form.project_name} preview` : "Property gallery preview"}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const currentSrc = e.currentTarget.src || "";
                              if (isGoogleDriveImage(path) && currentSrc.includes("googleusercontent.com")) {
                                e.currentTarget.src = driveDirectFallbackUrl(path, 400);
                                return;
                              }
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = "/images/luxe/luxury_villa.webp";
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(path)}
                            data-testid="remove-image"
                            className="absolute top-1 right-1 w-7 h-7 bg-[var(--admin-surface)]/90 border border-[var(--admin-accent)]/40 flex items-center justify-center text-[var(--admin-accent)] hover:bg-[var(--admin-accent)] hover:text-white transition rounded"
                            title="Remove image"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="p-2 bg-[var(--admin-surface)] border-t border-[var(--admin-border-subtle)]">
                          <span className="text-[10px] text-[var(--admin-text-muted)] truncate block font-mono" title={path}>
                            {path}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  {driveImages.length === 0 && (
                    <p className="text-xs text-[var(--admin-text-muted)] mb-6 italic">No Google Drive images added yet.</p>
                  )}
                </>
              );
            })()}

            {/* Google Drive Image Link Input */}
            <div>
              <label className="input-label">Google Drive Image Link</label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  data-testid="form-drive-image-url"
                  className="input-filled flex-1 font-mono text-xs"
                  placeholder="https://drive.google.com/file/d/.../view (paste single or multiple links)"
                  value={driveInputUrl}
                  onChange={(e) => setDriveInputUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addDriveImage();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={addDriveImage}
                  data-testid="add-drive-image-button"
                  className="btn-admin-secondary shrink-0 inline-flex items-center justify-center gap-2"
                >
                  + Add Drive Image
                </button>
              </div>
              <p className="text-[11px] text-[var(--admin-text-muted)] mt-2">
                Paste any Google Drive link (e.g. view, sharing, or /file/d/ link). Links are automatically saved when submitting.
              </p>
            </div>
          </section>

        {/* Details */}
        <section className="admin-card rounded-[8px] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 pb-3 border-b border-[var(--admin-border-subtle)]">
            <div className="w-2 h-2 rounded-full bg-[var(--admin-accent)]" />
            <h2 className="text-sm font-semibold tracking-wider uppercase text-[var(--admin-text-primary)]">
              3. Specifications &amp; Amenities
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="input-label">RERA Number</label>
              <input data-testid="form-rera" className="input-filled" value={form.rera_number} onChange={(e) => set("rera_number", e.target.value)} />
            </div>
            <div>
              <label className="input-label">Possession Date</label>
              <input data-testid="form-possession" className="input-filled" value={form.possession_date} onChange={(e) => set("possession_date", e.target.value)} placeholder="e.g. Dec 2027" />
            </div>
            <div>
              <label className="input-label">Bedrooms</label>
              <input data-testid="form-bedrooms" className="input-filled" value={form.bedrooms} onChange={(e) => set("bedrooms", e.target.value)} placeholder="e.g. 3 BHK, 4 BHK" />
            </div>
            <div>
              <label className="input-label">Area (sqft)</label>
              <input data-testid="form-area" className="input-filled" value={form.area_sqft} onChange={(e) => set("area_sqft", e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <label className="input-label">Google Maps Embed URL</label>
              <input data-testid="form-maps" className="input-filled" value={form.google_maps_url} onChange={(e) => set("google_maps_url", e.target.value)} placeholder="https://www.google.com/maps/embed?..." />
            </div>
            <div className="md:col-span-2">
              <label className="input-label">Amenities</label>
              <div className="flex gap-2 mb-3">
                <input
                  data-testid="form-amenity-input"
                  className="input-filled flex-1"
                  value={amenityInput}
                  onChange={(e) => setAmenityInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addAmenity(); } }}
                  placeholder="e.g. Swimming Pool, Clubhouse"
                />
                <button type="button" onClick={addAmenity} className="btn-admin-secondary">Add</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {form.amenities.map((a) => (
                  <span key={a} className="border border-[var(--admin-border)] bg-[var(--admin-surface-muted)] text-[var(--admin-text-primary)] text-xs px-3 py-1.5 flex items-center gap-2 rounded">
                    {a}
                    <button type="button" onClick={() => setForm((f) => ({ ...f, amenities: f.amenities.filter((x) => x !== a) }))} className="text-[var(--admin-accent)] hover:text-rose-500">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Property Brochure */}
        <section className="admin-card rounded-[8px] p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--admin-border-subtle)]">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-[var(--admin-accent)]" />
              <h2 className="text-sm font-semibold tracking-wider uppercase text-[var(--admin-text-primary)]">
                4. Property Brochure
              </h2>
            </div>
            <label className="flex items-center gap-2.5 cursor-pointer text-[var(--admin-text-primary)]">
              <input
                type="checkbox"
                data-testid="form-has-brochure"
                checked={Boolean(form.has_brochure)}
                disabled={!(form.brochure_url || "").trim()}
                onChange={(e) => set("has_brochure", e.target.checked)}
                className="w-4 h-4 accent-[var(--admin-accent)] disabled:opacity-40"
              />
              <span className="text-xs tracking-[0.15em] uppercase font-medium">
                Enable Brochure Download
              </span>
            </label>
          </div>

          <div className="space-y-4">
            <div>
              <label className="input-label">Google Drive PDF Brochure URL</label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="url"
                  data-testid="form-brochure-url"
                  className="input-filled flex-1 font-mono text-xs"
                  placeholder="https://drive.google.com/file/d/FILE_ID/view?usp=sharing"
                  value={form.brochure_url || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      brochure_url: val,
                      has_brochure: val.trim() ? (prev.brochure_url ? prev.has_brochure : true) : false,
                    }));
                  }}
                />
                {(form.brochure_url || "").trim() && (
                  <div className="flex items-center gap-2 shrink-0">
                    {extractDriveFileId(form.brochure_url) && (
                      <a
                        href={`https://drive.google.com/file/d/${extractDriveFileId(form.brochure_url)}/view`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-admin-secondary inline-flex items-center gap-1.5 text-xs"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Preview</span>
                      </a>
                    )}
                    <button
                      type="button"
                      data-testid="remove-brochure-btn"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          brochure_url: "",
                          has_brochure: false,
                        }))
                      }
                      className="btn-admin-secondary text-rose-500 border-rose-500/30 hover:bg-rose-500/10 inline-flex items-center gap-1.5 text-xs"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                )}
              </div>

              {(form.brochure_url || "").trim() ? (
                extractDriveFileId(form.brochure_url) ? (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-emerald-500 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Valid Google Drive link detected (File ID: {extractDriveFileId(form.brochure_url)})</span>
                  </p>
                ) : (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-rose-500 font-medium">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Invalid URL. Use a https://drive.google.com/file/d/... link.</span>
                  </p>
                )
              ) : (
                <p className="text-[11px] text-[var(--admin-text-muted)] mt-2 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[var(--admin-accent)] shrink-0" />
                  <span>Optional: paste a Google Drive PDF link. Visitors will submit an enquiry before downloading.</span>
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Status */}
        <section className="admin-card rounded-[8px] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 pb-3 border-b border-[var(--admin-border-subtle)]">
            <div className="w-2 h-2 rounded-full bg-[var(--admin-accent)]" />
            <h2 className="text-sm font-semibold tracking-wider uppercase text-[var(--admin-text-primary)]">
              5. Publication &amp; Feature Visibility
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="input-label">Status</label>
              <select data-testid="form-status" className="input-filled" value={form.status} onChange={(e) => set("status", e.target.value)}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="unpublished">Unpublished</option>
              </select>
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-3 cursor-pointer text-[var(--admin-text-primary)]">
                <input
                  type="checkbox"
                  data-testid="form-featured"
                  checked={form.is_featured}
                  onChange={(e) => set("is_featured", e.target.checked)}
                  className="w-4 h-4 accent-[var(--admin-accent)]"
                />
                <span className="text-xs tracking-[0.2em] uppercase font-medium">Mark as Featured</span>
              </label>
            </div>
          </div>
        </section>

        <div className="flex items-center gap-4 pt-4 border-t border-[var(--admin-border-subtle)]">
          <button
            type="submit"
            disabled={saving}
            data-testid="form-submit"
            className="btn-admin-primary"
          >
            {saving ? "Saving..." : (isEdit ? "Update Property" : "Create Property")}
          </button>
          <Link
            to="/admin/properties"
            className="btn-admin-secondary"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
