import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpenText,
  Edit3,
  Eye,
  Layers,
  Trash2,
} from 'lucide-react';
import {
  DeleteConfirmModal,
  DropdownArrow,
  EmptyState,
  ErrorBanner,
  PageHeader,
  PageLoading,
  SearchBar,
  SuccessBanner,
} from '../../components/ui';
import { RowActionsMenu } from '../../components/ui/RowActionsMenu';
import {
  deleteCourse,
  getCourses,
  COURSE_DURATIONS,
  type Course,
} from '../../api/courses';
import { axiosMessage } from '../../api/http';
import { renderCourseIcon } from '../../config/courseIcons';
import { ADMIN_ROLE_STORAGE_KEY, canDelete } from '../../utils/auth';

export interface CourseListProps {
  onCreate: () => void;
  onEdit: (course: Course) => void;
  onView: (course: Course) => void;
  refreshKey?: number;
}

export default function CourseList({
  onCreate,
  onEdit,
  onView,
  refreshKey = 0,
}: CourseListProps) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const canDeleteRecords = canDelete(
    localStorage.getItem(ADMIN_ROLE_STORAGE_KEY),
  );

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadCourses = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getCourses({
        page: 1,
        limit: 100,
        search: search || undefined,
        category: category || undefined,
      });
      setCourses(response.data || []);
    } catch (err: unknown) {
      setError(
        axiosMessage(
          err,
          'Failed to load courses. Make sure the backend is running.'
        )
      );
      setCourses([]);
    } finally {
      setLoading(false);
    }
  }, [search, category]);

  useEffect(() => {
    void loadCourses();
  }, [loadCourses, refreshKey]);

  const categories = useMemo(
    () => Array.from(new Set(courses.map((course) => course.category))).sort(),
    [courses]
  );

  const totalModules = useMemo(
    () =>
      courses.reduce(
        (sum, course) =>
          sum +
          COURSE_DURATIONS.reduce(
            (inner, duration) => inner + (course.durations?.[duration]?.length ?? 0),
            0
          ),
        0
      ),
    [courses]
  );

  const showSuccess = (message: string) => {
    setSuccessBanner(message);
    setTimeout(() => setSuccessBanner(null), 4000);
  };

  const handleDeleteConfirm = async () => {
    if (!canDeleteRecords || !selectedCourse) return;
    setIsDeleting(true);
    try {
      await deleteCourse(selectedCourse.id);
      setCourses((prev) => prev.filter((course) => course.id !== selectedCourse.id));
      setIsDeleteOpen(false);
      setSelectedCourse(null);
      showSuccess('Course deleted successfully.');
    } catch (err: unknown) {
      setError(axiosMessage(err, 'Failed to delete course.'));
      setIsDeleteOpen(false);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full animate-fade-in">
      <PageHeader
        action={{ label: 'Create Course', onClick: onCreate }}
        actionStyle="uppercase"
      />

      {successBanner && (
        <SuccessBanner message={successBanner} variant="compact" />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="glass-panel p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-accent-primary/10 flex items-center justify-center text-accent-primary border border-accent-primary/20">
            <BookOpenText size={20} />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider">
              Total Courses
            </span>
            <span className="text-lg font-bold text-text-primary">
              {courses.length}
            </span>
          </div>
        </div>
        <div className="glass-panel p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-accent-secondary/10 flex items-center justify-center text-accent-secondary border border-accent-secondary/20">
            <Layers size={20} />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider">
              Categories
            </span>
            <span className="text-lg font-bold text-text-primary">
              {categories.length}
            </span>
          </div>
        </div>
        <div className="glass-panel p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-accent-info/10 flex items-center justify-center text-accent-info border border-accent-info/20">
            <Layers size={20} />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider">
              Curriculum Modules
            </span>
            <span className="text-lg font-bold text-text-primary">
              {totalModules}
            </span>
          </div>
        </div>
      </div>

      <SearchBar
        value={searchInput}
        onChange={setSearchInput}
        placeholder="Search courses by title, category or qualification..."
      >
        <div className="relative inline-flex">
          <select
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
            }}
            className="appearance-none bg-brand-dark/50 border border-brand-border rounded-lg py-2 pl-3 pr-9 text-xs text-text-secondary outline-none cursor-pointer max-w-[220px]"
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <DropdownArrow />
        </div>
      </SearchBar>

      {error && (
        <ErrorBanner error={error} onRetry={loadCourses} retryLabel="Retry" />
      )}

      {loading ? (
        <PageLoading message="Loading courses..." />
      ) : courses.length === 0 ? (
        <EmptyState
          icon={<BookOpenText size={28} />}
          title={search || category ? 'No Results Found' : 'No Courses Yet'}
          description={
            search || category
              ? `No courses matched the current filters. Try different keywords.`
              : 'Create your first course to publish its curriculum.'
          }
          action={!search && !category ? { label: 'Add First Course', onClick: onCreate } : undefined}
        />
      ) : (
        <div className="glass-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-brand-border bg-brand-dark/40">
                  {[
                    'Course',
                    'Category',
                    'Qualifications',
                    'Curriculum',
                    'Actions',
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
                {courses.map((course) => {
                  const moduleCount = COURSE_DURATIONS.reduce(
                    (sum, duration) =>
                      sum + (course.durations?.[duration]?.length ?? 0),
                    0
                  );
                  return (
                    <tr
                      key={course.id}
                      className="border-b border-brand-border/60 hover:bg-brand-hover/50 transition-colors"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3 max-w-[260px]">
                          <span className="w-9 h-9 shrink-0 rounded-lg border border-accent-primary/20 bg-accent-primary/10 flex items-center justify-center text-accent-primary">
                            {renderCourseIcon(course.icon, 17)}
                          </span>
                          <div className="flex flex-col gap-0.5 min-w-0">
                            <span className="text-[13px] font-semibold text-text-primary truncate">
                              {course.title}
                            </span>
                            <span className="text-[10px] text-text-muted truncate">
                              {course.description}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-text-secondary">
                        {course.category || '—'}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-text-secondary max-w-[200px] truncate">
                        {course.qualifications?.length
                          ? course.qualifications.slice(0, 3).join(' · ')
                          : '—'}
                        {(course.qualifications?.length ?? 0) > 3 ? '…' : ''}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-text-secondary">
                        {moduleCount} module(s)
                      </td>
                      <td className="px-4 py-3.5">
                        <RowActionsMenu
                          label={`Actions for course ${course.title}`}
                          actions={[
                            { label: 'View', icon: <Eye size={14} />, onSelect: () => onView(course) },
                            { label: 'Edit', icon: <Edit3 size={14} />, onSelect: () => onEdit(course) },
                            ...(canDeleteRecords
                              ? [{ label: 'Delete', icon: <Trash2 size={14} />, onSelect: () => { setSelectedCourse(course); setIsDeleteOpen(true); }, danger: true }]
                              : []),
                          ]}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {canDeleteRecords && (
        <DeleteConfirmModal
          isOpen={isDeleteOpen}
          isSubmitting={isDeleting}
          onClose={() => setIsDeleteOpen(false)}
          onConfirm={handleDeleteConfirm}
          title="Delete Course"
          confirmLabel="Delete Course"
          description={
            <>
              Are you sure you want to delete{' '}
              <strong className="text-text-primary">"{selectedCourse?.title}"</strong>
              ? This cannot be undone.
            </>
          }
        />
      )}
    </div>
  );
}
