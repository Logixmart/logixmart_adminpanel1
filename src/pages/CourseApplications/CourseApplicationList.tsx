import { useCallback, useEffect, useState } from "react";
import { ClipboardCheck, Download, Eye, Loader2, Trash2 } from "lucide-react";
import {
  DeleteConfirmModal,
  DropdownArrow,
  EmptyState,
  ErrorBanner,
  PageHeader,
  PageLoading,
  Pagination,
  SearchBar,
  SuccessBanner,
} from "../../components/ui";
import { RowActionsMenu } from "../../components/ui/RowActionsMenu";
import { axiosMessage } from "../../api/http";
import {
  COURSE_DURATIONS,
  getCourses,
  type CourseDurationKey,
} from "../../api/courses";
import {
  deleteCourseApplication,
  exportCourseApplications,
  getCourseApplications,
  type CourseApplication,
  type CourseApplicationStatus,
} from "../../api/courseApplication";
import {
  ADMIN_ROLE_STORAGE_KEY,
  canDelete,
  isSuperAdmin,
  triggerBlobDownload,
} from "../../utils/auth";
import { formatDate } from "../../utils/format";
import {
  COURSE_APPLICATION_STATUSES,
  COURSE_APPLICATION_STATUS_STYLES,
} from "./utils/courseApplicationHelpers";

export interface CourseApplicationListProps {
  onView: (id: string) => void;
  refreshKey?: number;
}

export default function CourseApplicationList({
  onView,
  refreshKey = 0,
}: CourseApplicationListProps) {
  const [applications, setApplications] = useState<CourseApplication[]>([]);
  const [courses, setCourses] = useState<{ id: number; title: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [courseId, setCourseId] = useState("");
  const [duration, setDuration] = useState<CourseDurationKey | "">("");
  const [status, setStatus] = useState<CourseApplicationStatus | "">("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<CourseApplication | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const canExport = isSuperAdmin(localStorage.getItem(ADMIN_ROLE_STORAGE_KEY));
  const canDeleteRecords = canDelete(
    localStorage.getItem(ADMIN_ROLE_STORAGE_KEY),
  );

  const limit = 20;

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    getCourses({ page: 1, limit: 100 })
      .then((response) =>
        setCourses(
          (response.data || []).map((course) => ({
            id: course.id,
            title: course.title,
          })),
        ),
      )
      .catch(() => setCourses([]));
  }, []);

  const loadApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getCourseApplications({
        page,
        limit,
        search: search || undefined,
        courseId: courseId ? Number(courseId) : undefined,
        duration: duration || undefined,
        status: status || undefined,
      });
      setApplications(response.data || []);
      setTotal(response.pagination?.total ?? 0);
      setTotalPages(response.pagination?.totalPages ?? 1);
    } catch (err: unknown) {
      setError(
        axiosMessage(
          err,
          "Failed to load course applications. Make sure the backend is running.",
        ),
      );
      setApplications([]);
    } finally {
      setLoading(false);
    }
  }, [search, courseId, duration, status, page]);

  useEffect(() => {
    void loadApplications();
  }, [loadApplications, refreshKey]);

  const showSuccess = (message: string) => {
    setSuccessBanner(message);
    setTimeout(() => setSuccessBanner(null), 4000);
  };

  const handleDeleteConfirm = async () => {
    if (!canDeleteRecords || !selected) return;
    setIsDeleting(true);
    try {
      await deleteCourseApplication(selected.id);
      setIsDeleteOpen(false);
      setSelected(null);
      showSuccess("Course application deleted successfully.");
      loadApplications();
    } catch (err: unknown) {
      setError(axiosMessage(err, "Failed to delete course application."));
      setIsDeleteOpen(false);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExportExcel = async () => {
    if (!canExport) return;
    setIsExporting(true);
    try {
      const activeSearch = searchInput.trim() || search;
      const blob = await exportCourseApplications({
        search: activeSearch || undefined,
        courseId: courseId ? Number(courseId) : undefined,
        duration: duration || undefined,
        status: status || undefined,
      });
      const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
      triggerBlobDownload(blob, `course-applications-${stamp}.xlsx`);
      const filterHint =
        activeSearch || courseId || duration || status
          ? " (current filters applied)"
          : "";
      showSuccess(`Applications exported to Excel${filterHint}.`);
    } catch (err: unknown) {
      setError(
        axiosMessage(
          err,
          "Failed to export course applications. Super admin access required.",
        ),
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full animate-fade-in">
      <PageHeader
        trailing={
          <div className="flex items-center gap-3">
            {canExport && (
              <button
                type="button"
                onClick={handleExportExcel}
                disabled={isExporting}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-brand-border bg-brand-card/80 text-xs font-semibold text-text-secondary hover:text-text-primary hover:border-accent-primary/30 disabled:opacity-60"
              >
                {isExporting ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Download size={14} />
                )}
                {searchInput || courseId || duration || status
                  ? "Download Filtered Excel"
                  : "Download Excel"}
              </button>
            )}
            <span className="text-xs text-text-secondary font-semibold">
              {total} total
            </span>
          </div>
        }
      />

      {successBanner && (
        <SuccessBanner message={successBanner} variant="compact" />
      )}

      <SearchBar
        value={searchInput}
        onChange={setSearchInput}
        placeholder="Search by applicant name, email or course..."
      >
        <div className="relative inline-flex">
          <select
            value={courseId}
            onChange={(event) => {
              setCourseId(event.target.value);
              setPage(1);
            }}
            className="appearance-none bg-brand-dark/50 border border-brand-border rounded-lg py-2 pl-3 pr-9 text-xs text-text-secondary outline-none cursor-pointer max-w-55"
            aria-label="Filter by course"
          >
            <option value="">All courses</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.title}
              </option>
            ))}
          </select>
          <DropdownArrow />
        </div>
        <div className="relative inline-flex">
          <select
            value={duration}
            onChange={(event) => {
              setDuration(event.target.value as CourseDurationKey | "");
              setPage(1);
            }}
            className="appearance-none bg-brand-dark/50 border border-brand-border rounded-lg py-2 pl-3 pr-9 text-xs text-text-secondary outline-none cursor-pointer"
            aria-label="Filter by duration"
          >
            <option value="">All durations</option>
            {COURSE_DURATIONS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <DropdownArrow />
        </div>
        <div className="relative inline-flex">
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as CourseApplicationStatus | "");
              setPage(1);
            }}
            className="appearance-none bg-brand-dark/50 border border-brand-border rounded-lg py-2 pl-3 pr-9 text-xs text-text-secondary outline-none cursor-pointer"
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            {COURSE_APPLICATION_STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <DropdownArrow />
        </div>
      </SearchBar>

      {error && (
        <ErrorBanner
          error={error}
          onRetry={loadApplications}
          title="API Error"
          retryLabel="Retry"
        />
      )}

      {loading ? (
        <PageLoading message="Loading course applications..." />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck size={28} />}
          title="No Course Applications Found"
          description={
            search || courseId || duration || status
              ? "Try adjusting search or filters."
              : "Applications will appear here when candidates apply for a course."
          }
        />
      ) : (
        <>
          <div className="glass-panel overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-245">
                <thead>
                  <tr className="border-b border-brand-border bg-brand-dark/40">
                    {[
                      "Applicant",
                      "Course",
                      "Duration",
                      "Qualification",
                      "Status",
                      "Applied Date",
                      "Actions",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="px-4 py-3 text-[10px] font-bold text-text-muted uppercase tracking-wider"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {applications.map((application) => (
                    <tr
                      key={application.id}
                      className="border-b border-brand-border/60 hover:bg-brand-hover/50 transition-colors"
                    >
                      <td className="px-4 py-3.5 text-[13px] font-semibold text-text-primary">
                        {application.applicantName}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-text-secondary max-w-50 truncate">
                        {application.course || "—"}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-text-secondary">
                        {application.duration || "—"}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-text-secondary max-w-45 truncate">
                        {application.qualification || "—"}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md border ${
                            COURSE_APPLICATION_STATUS_STYLES[
                              application.status
                            ] ?? COURSE_APPLICATION_STATUS_STYLES.PENDING
                          }`}
                        >
                          {application.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-text-secondary">
                        {formatDate(application.createdAt)}
                      </td>
                      <td className="px-4 py-3.5">
                        <RowActionsMenu
                          label={`Actions for application from ${application.applicantName}`}
                          actions={[
                            {
                              label: "View",
                              icon: <Eye size={14} />,
                              onSelect: () => onView(application.id),
                            },
                            ...(canDeleteRecords
                              ? [{
                                  label: "Delete",
                                  icon: <Trash2 size={14} />,
                                  onSelect: () => {
                                    setSelected(application);
                                    setIsDeleteOpen(true);
                                  },
                                  danger: true,
                                }]
                              : []),
                          ]}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      {canDeleteRecords && (
        <DeleteConfirmModal
          isOpen={isDeleteOpen}
          isSubmitting={isDeleting}
          onClose={() => setIsDeleteOpen(false)}
          onConfirm={handleDeleteConfirm}
          title="Delete Course Application"
          description={
            <>
              Delete application from{" "}
              <strong className="text-text-primary">
                "{selected?.applicantName}"
              </strong>
              ? This cannot be undone.
            </>
          }
        />
      )}
    </div>
  );
}
