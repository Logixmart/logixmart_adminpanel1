import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, Edit3, Loader2 } from 'lucide-react';
import {
  COURSE_DURATIONS,
  getCourseById,
  type Course,
  type CourseDurationKey,
} from '../../api/courses';
import { axiosMessage } from '../../api/http';
import { DetailRow } from '../../components/ui';
import { renderCourseIcon } from '../../config/courseIcons';

export interface CourseDetailsProps {
  courseId: number;
  onBack: (shouldRefresh: boolean) => void;
  onEdit: (course: Course) => void;
}

export default function CourseDetails({
  courseId,
  onBack,
  onEdit,
}: CourseDetailsProps) {
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCourse = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getCourseById(courseId);
      setCourse(data);
    } catch (err: unknown) {
      setError(axiosMessage(err, 'Failed to load course details.'));
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    void loadCourse();
  }, [loadCourse]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Loader2 className="animate-spin text-accent-primary" size={32} />
        <span className="text-xs text-text-muted font-medium">
          Loading course details...
        </span>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex flex-col gap-4">
        <button
          type="button"
          onClick={() => onBack(false)}
          className="self-start cursor-pointer text-xs text-text-secondary flex items-center gap-2 bg-transparent border-none"
        >
          <ArrowLeft size={14} /> Back
        </button>
        <div className="glass-panel p-6 text-accent-danger text-xs flex items-center gap-2">
          <AlertCircle size={16} />
          {error || 'Course not found.'}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-[900px] animate-fade-in">
      <div className="flex items-start justify-between gap-3">
        <button
          type="button"
          onClick={() => onBack(false)}
          className="self-start cursor-pointer text-xs text-text-secondary hover:text-text-primary flex items-center gap-2 bg-transparent border-none"
        >
          <ArrowLeft size={14} /> Back to courses
        </button>
        <button
          type="button"
          onClick={() => onEdit(course)}
          className="cursor-pointer font-semibold text-[11px] py-2 px-3 rounded-md border border-brand-border bg-brand-dark/40 hover:bg-brand-hover text-text-secondary hover:text-text-primary flex items-center gap-1.5 transition-all"
        >
          <Edit3 size={12} /> Edit Course
        </button>
      </div>

      <div className="flex flex-col gap-1.5">
        <h1 className="text-xl font-bold text-text-primary tracking-tight">
          Course Details
        </h1>
        <p className="text-xs text-text-muted">
          Review course information and its duration-wise curriculum.
        </p>
      </div>

      {error && (
        <div className="bg-accent-danger/10 border border-accent-danger/20 text-accent-danger p-3 rounded-lg text-xs font-semibold flex items-center gap-2">
          <AlertCircle size={14} />
          {error}
        </div>
      )}

      <section className="glass-panel p-5 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-[11px] font-bold text-text-muted uppercase tracking-wider">
            Overview
          </h2>
          <span className="w-10 h-10 rounded-lg border border-accent-primary/20 bg-accent-primary/10 flex items-center justify-center text-accent-primary">
            {renderCourseIcon(course.icon, 20)}
          </span>
        </div>
        <DetailRow label="Title" value={course.title || '—'} />
        <DetailRow label="Category" value={course.category || '—'} />
        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">
            Description
          </span>
          <p className="text-xs text-text-primary leading-relaxed whitespace-pre-wrap">
            {course.description || '—'}
          </p>
        </div>
      </section>

      <section className="glass-panel p-5 flex flex-col gap-3">
        <h2 className="text-[11px] font-bold text-text-muted uppercase tracking-wider">
          Eligible Qualifications
        </h2>
        {course.qualifications?.length ? (
          <div className="flex flex-wrap gap-2">
            {course.qualifications.map((qualification) => (
              <span
                key={qualification}
                className="text-[11px] font-semibold px-2.5 py-1 rounded-md border border-accent-secondary/20 bg-accent-secondary/10 text-accent-secondary"
              >
                {qualification}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-text-muted">No qualifications added.</p>
        )}
      </section>

      {COURSE_DURATIONS.map((duration: CourseDurationKey) => {
        const modules = course.durations?.[duration] ?? [];
        return (
          <section
            key={duration}
            className="glass-panel p-5 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[11px] font-bold text-text-muted uppercase tracking-wider">
                {duration} Curriculum
              </h2>
              <span className="text-[10px] text-text-muted">
                {modules.length} module(s)
              </span>
            </div>
            {modules.length === 0 ? (
              <p className="text-xs text-text-muted">
                No modules added for this duration.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {modules.map((module, index) => (
                  <div
                    key={index}
                    className="rounded-lg border border-brand-border bg-brand-dark/30 p-4 flex flex-col gap-2"
                  >
                    <span className="text-xs font-semibold text-text-primary">
                      {index + 1}. {module.title}
                    </span>
                    <ul className="flex flex-col gap-1 pl-4 list-disc">
                      {module.topics.map((topic, topicIndex) => (
                        <li
                          key={topicIndex}
                          className="text-xs text-text-secondary leading-relaxed"
                        >
                          {topic}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
