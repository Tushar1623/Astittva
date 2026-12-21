import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import api, {
  extractApiErrorMessage,
  isGoogleDriveImage,
  driveImageUrl,
  driveDirectFallbackUrl,
  fileUrl,
} from "@/lib/api";
import { pickPropertyFallback } from "@/components/PropertyCard";
import SafeImage from "@/components/SafeImage";
import { Plus, Pencil, Trash2, Eye, EyeOff, Building2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import AdminHeader from "@/components/admin/AdminHeader";
import StatusBadge from "@/components/admin/StatusBadge";
import DeleteConfirmModal from "@/components/admin/DeleteConfirmModal";
import AdminPagination from "@/components/admin/AdminPagination";
import AdminFilterBar from "@/components/admin/AdminFilterBar";
import AdminEmptyState from "@/components/admin/AdminEmptyState";

export default function AdminPropertiesPage() {
  const { user } = useAuth();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  // Delete Modal State
  const [deleteTarget, setDeleteTarget] = useState(null); // { id, name }
  const [isDeleting, setIsDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .get("/admin/properties")
      .then(({ data }) => setProperties(Array.isArray(data) ? data : []))
      .catch((e) => {
        setProperties([]);
        toast.error(extractApiErrorMessage(e, "Failed to load properties."));
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const setStatus = async (id, status) => {
    try {
      await api.patch(`/admin/properties/${id}/status`, { status });
      toast.success(`Property status updated to "${status}"`);
      load();
    } catch (e) {
      toast.error(extractApiErrorMessage(e, "Failed to update property status."));
    }
  };

  const confirmRemove = async () => {
    if (!deleteTarget || isDeleting) return;
    try {
      setIsDeleting(true);
      await api.delete(`/admin/properties/${deleteTarget.id}`);
      toast.success("Property deleted successfully");
      setDeleteTarget(null);
      load();
    } catch (e) {
      toast.error(extractApiErrorMessage(e, "Failed to delete property"));
    } finally {
      setIsDeleting(false);
    }
  };

  // Status Counts
  const statusCounts = useMemo(() => {
    let pub = 0;
    let drf = 0;
    properties.forEach((p) => {
      if (p.status === "published") pub++;
      else drf++;
    });
    return {
      published: pub,
      draft: drf,
    };
  }, [properties]);

  // Filtered List
  const filtered = useMemo(() => {
    return properties.filter((p) => {
      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "published" && p.status === "published") ||
        (statusFilter === "draft" && p.status !== "published");

      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (p.project_name && p.project_name.toLowerCase().includes(q)) ||
        (p.builder && p.builder.toLowerCase().includes(q)) ||
        (p.location && p.location.toLowerCase().includes(q)) ||
        (p.city && p.city.toLowerCase().includes(q)) ||
        (p.property_type && p.property_type.toLowerCase().includes(q));

      return matchesStatus && matchesSearch;
    });
  }, [properties, statusFilter, search]);

  // Paginated List
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage, pageSize]);

  return (
    <div data-testid="admin-properties-page" className="space-y-6">
      {/* Unified Header */}
      <AdminHeader
        category="INVENTORY"
        subcategory="PORTFOLIO"
        title="Properties"
        subtitle="Manage luxury residential projects, commercial towers, floor plans, pricing, and public showcase status."
        onRefresh={load}
        refreshing={loading}
        actions={
          <Link
            to="/admin/properties/new"
            data-testid="add-property-btn"
            className="btn-admin-primary"
          >
            <Plus className="w-4 h-4" />
            <span>Add Property</span>
          </Link>
        }
      />

      {/* Filter and Search Bar */}
      <AdminFilterBar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setCurrentPage(1);
        }}
        searchPlaceholder="Search project, builder, city, type..."
        statusFilter={statusFilter}
        onStatusChange={(st) => {
          setStatusFilter(st);
          setCurrentPage(1);
        }}
        statusOptions={["ALL", "published", "draft"]}
        statusCounts={statusCounts}
        totalCount={properties.length}
      />

      {/* Main Table */}
      {loading ? (
        <div className="text-[var(--admin-text-muted)] text-center py-20 tracking-[0.3em] uppercase text-xs">
          Loading Properties…
        </div>
      ) : filtered.length === 0 ? (
        <AdminEmptyState
          icon={Building2}
          title={statusFilter === "ALL" && !search ? "No properties created yet." : "No properties matched your search."}
          message={
            statusFilter === "ALL" && !search
              ? "Create your first luxury development project using the button above."
              : "Try adjusting your search keywords or filter status."
          }
          onClearFilters={
            statusFilter !== "ALL" || search
              ? () => {
                  setStatusFilter("ALL");
                  setSearch("");
                }
              : null
          }
        />
      ) : (
        <div className="admin-table-wrap">
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[640px]" data-testid="properties-table">
              <thead className="admin-thead">
                <tr>
                  <th className="text-left p-4">Project &amp; Builder</th>
                  <th className="text-left p-4 hidden md:table-cell">City &amp; Location</th>
                  <th className="text-left p-4 hidden lg:table-cell">Type &amp; Category</th>
                  <th className="text-left p-4">Status</th>
                  <th className="text-right p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((p) => (
                  <tr
                    key={p.id}
                    className="admin-tr transition-colors"
                  >
                    {/* Project */}
                    <td className="p-4">
                      <div className="flex items-center gap-3.5">
                        {(() => {
                          const fallback = pickPropertyFallback(p.id);
                          const candidateImages = [
                            ...(p.featured_image ? [p.featured_image] : []),
                            ...(Array.isArray(p.images) ? p.images : []),
                          ];
                          const driveImg = candidateImages.find(isGoogleDriveImage);
                          const anyHttpImg = candidateImages.find(
                            (img) =>
                              typeof img === "string" &&
                              (img.startsWith("http") || img.startsWith("/uploads/")) &&
                              !img.includes("astitva-realestate")
                          );
                          const primaryCandidate = driveImg || anyHttpImg || candidateImages[0] || fallback;
                          return (
                            <SafeImage
                              src={primaryCandidate}
                              alt={p.project_name || "Property thumbnail"}
                              type="property"
                              seed={p.id}
                              fallbackSrc={fallback}
                              width={150}
                              className="w-12 h-12 object-cover border border-[var(--admin-border)] rounded-[4px] shrink-0 bg-[var(--admin-surface-muted)]"
                            />
                          );
                        })()}
                        <div className="min-w-0">
                          <Link
                            to={`/admin/properties/${p.id}/edit`}
                            className="text-[var(--admin-text-primary)] font-display text-sm font-medium hover:text-[var(--admin-accent)] transition-colors block truncate max-w-[220px]"
                          >
                            {p.project_name}
                          </Link>
                          <div className="text-[var(--admin-text-muted)] text-xs truncate max-w-[200px]">
                            {p.builder || "—"}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* City & Location */}
                    <td className="p-4 text-xs hidden md:table-cell">
                      <div className="font-medium text-[var(--admin-text-primary)]">{p.city || "Kolkata"}</div>
                      <div className="text-[var(--admin-text-muted)] text-[11px] truncate max-w-[180px]">
                        {p.location || "—"}
                      </div>
                    </td>

                    {/* Type & Category */}
                    <td className="p-4 text-xs hidden lg:table-cell">
                      <div className="text-[var(--admin-text-primary)]">{p.property_type || "Residential"}</div>
                      <div className="text-[var(--admin-accent)] text-[10px] tracking-wider uppercase font-semibold">
                        {p.property_category || "Luxury"}
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="p-4 whitespace-nowrap">
                      <StatusBadge status={p.status || "draft"} />
                    </td>

                    {/* Actions */}
                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {p.status !== "published" ? (
                          <button
                            type="button"
                            onClick={() => setStatus(p.id, "published")}
                            title="Publish Live"
                            className="p-1.5 text-[var(--admin-text-muted)] hover:text-emerald-500 hover:bg-emerald-500/15 rounded transition-colors"
                            data-testid={`publish-${p.id}`}
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setStatus(p.id, "unpublished")}
                            title="Unpublish (Save as Draft)"
                            className="p-1.5 text-[var(--admin-text-muted)] hover:text-amber-500 hover:bg-amber-500/15 rounded transition-colors"
                            data-testid={`unpublish-${p.id}`}
                          >
                            <EyeOff className="w-4 h-4" />
                          </button>
                        )}

                        <Link
                          to={`/admin/properties/${p.id}/edit`}
                          className="p-1.5 text-[var(--admin-text-muted)] hover:text-[var(--admin-accent)] hover:bg-[var(--admin-surface-muted)] rounded transition-colors"
                          title="Edit Property"
                          data-testid={`edit-${p.id}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </Link>

                        {user?.role === "admin" && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget({ id: p.id, name: p.project_name })}
                            className="p-1.5 text-[var(--admin-text-muted)] hover:text-rose-500 hover:bg-rose-500/15 rounded transition-colors"
                            title="Delete Property"
                            data-testid={`delete-${p.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Unified Pagination */}
          <AdminPagination
            totalItems={filtered.length}
            currentPage={currentPage}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            itemLabel="properties"
          />
        </div>
      )}

      {/* Unified Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Permanently Delete Property"
        itemName={deleteTarget?.name}
        itemType="Property"
        warning="This action cannot be undone. All project details, specifications, and associated media links will be permanently deleted."
        onConfirm={confirmRemove}
        onCancel={() => setDeleteTarget(null)}
        isDeleting={isDeleting}
      />
    </div>
  );
}
