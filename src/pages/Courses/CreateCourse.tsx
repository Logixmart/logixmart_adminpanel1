import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, ArrowLeft, BookOpenText, Loader2 } from "lucide-react";
import {
  COURSE_DURATIONS,
  createCourse,
  getCourseById,
  updateCourse,
  type CourseDurationKey,
} from "../../api/courses";
import { axiosMessage } from "../../api/http";
import { FIELD_INPUT_CLASS, FIELD_LABEL_CLASS } from "../../utils/styles";
import { CurriculumEditor, IconPicker, StringListEditor } from "./components";
import {
  courseFormToPayload,
  courseToForm,
  emptyCourseForm,
  validateCourseForm,
  type CourseDurationForm,
  type CourseFormState,
} from "./utils/courseHelpers";

export interface CreateCourseProps {
  mode?: "create" | "edit";
  courseId?: number | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function CreateCourse({
  mode = "create",
  courseId = null,
  onSuccess,
  onCancel,
}: CreateCourseProps) {
  const [form, setForm] = useState<CourseFormState>(emptyCourseForm);
  const [activeDuration, setActiveDuration] =
    useState<CourseDurationKey>("45 Days");
  const [loadingCourse, setLoadingCourse] = useState(
    mode === "edit" && courseId !== null,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (mode !== "edit" || courseId === null) return;

    let cancelled = false;

    const load = async () => {
      setLoadingCourse(true);
      setError(null);
      try {
        const course = await getCourseById(courseId);
        if (!cancelled) setForm(courseToForm(course));
      } catch (err: unknown) {
        if (!cancelled) {
          setError(axiosMessage(err, "Failed to load course details."));
        }
      } finally {
        if (!cancelled) setLoadingCourse(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [mode, courseId]);

  const setDurationModules = (
    duration: CourseDurationKey,
    modules: CourseDurationForm[],
  ) => {
    setForm((prev) => ({
      ...prev,
      durations: { ...prev.durations, [duration]: modules },
    }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    const validationError = validateCourseForm(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = courseFormToPayload(form);

    try {
      setSaving(true);
      if (mode === "edit" && courseId !== null) {
        await updateCourse(courseId, payload);
      } else {
        await createCourse(payload);
      }
      onSuccess();
    } catch (err: unknown) {
      setError(
        axiosMessage(
          err,
          mode === "edit"
            ? "Failed to update course."
            : "Failed to create course.",
        ),
      );
    } finally {
      setSaving(false);
    }
  };

  if (loadingCourse) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3 animate-fade-in">
        <Loader2 className="animate-spin text-accent-primary" size={32} />
        <span className="text-xs text-text-muted font-medium">
          Loading course details...
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-[900px] mx-auto animate-fade-in">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="cursor-pointer bg-transparent border border-brand-border text-text-secondary hover:text-text-primary hover:bg-brand-hover rounded-md p-2 transition-all"
          title="Back to courses"
          aria-label="Back to courses"
        >
          <ArrowLeft size={16} />
        </button>
        <div className="flex flex-col">
          <h1 className="text-xl font-bold text-text-primary tracking-tight flex items-center gap-2">
            <BookOpenText size={20} className="text-accent-primary" />
            {mode === "edit" ? "Edit Course" : "Create Course"}
          </h1>
          <p className="text-xs text-text-muted mt-0.5">
            {mode === "edit"
              ? "Update course details, qualifications and curriculum."
              : "Publish a new course with its qualifications and curriculum."}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="glass-panel p-6 sm:p-8 flex flex-col gap-6"
      >
        {error && (
          <div className="bg-accent-danger/10 border border-accent-danger/20 text-accent-danger p-3 rounded-lg text-xs font-semibold flex items-center gap-2">
            <AlertCircle size={14} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <section className="flex flex-col gap-4">
          <h2 className="text-[11px] font-bold text-text-muted uppercase tracking-wider">
            Course Details
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className={FIELD_LABEL_CLASS} htmlFor="course-title">
                Course Title
              </label>
              <input
                id="course-title"
                className={FIELD_INPUT_CLASS}
                placeholder="e.g., React Native Development"
                value={form.title}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, title: event.target.value }))
                }
                disabled={saving}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className={FIELD_LABEL_CLASS} htmlFor="course-category">
                Category
              </label>
              <input
                id="course-category"
                className={FIELD_INPUT_CLASS}
                placeholder="e.g., Mobile Development"
                value={form.category}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, category: event.target.value }))
                }
                disabled={saving}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className={FIELD_LABEL_CLASS} htmlFor="course-description">
                Description
              </label>
              <textarea
                id="course-description"
                className={`${FIELD_INPUT_CLASS} min-h-[100px] resize-y`}
                placeholder="Short overview of the course..."
                value={form.description}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    description: event.target.value,
                  }))
                }
                disabled={saving}
                required
              />
            </div>

            <div className="sm:col-span-2">
              <IconPicker
                value={form.icon}
                onChange={(icon) => setForm((prev) => ({ ...prev, icon }))}
                disabled={saving}
              />
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-3 border-t border-brand-border pt-6">
          <h2 className="text-[11px] font-bold text-text-muted uppercase tracking-wider">
            Eligible Qualifications
          </h2>
          <StringListEditor
            label="Qualifications"
            items={form.qualifications}
            onChange={(qualifications) =>
              setForm((prev) => ({ ...prev, qualifications }))
            }
            placeholder="e.g., B.Tech (CSE)"
            addLabel="Add qualification"
            disabled={saving}
          />
        </section>

        <section className="flex flex-col gap-4 border-t border-brand-border pt-6">
          <div className="flex flex-col gap-1.5">
            <h2 className="text-[11px] font-bold text-text-muted uppercase tracking-wider">
              Curriculum by Duration
            </h2>
            <p className="text-[10px] text-text-muted">
              Add modules and topics for each duration. Empty durations are kept
              out of the saved payload.
            </p>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Course duration"
          >
            {COURSE_DURATIONS.map((duration) => (
              <button
                key={duration}
                type="button"
                role="tab"
                aria-selected={activeDuration === duration}
                onClick={() => setActiveDuration(duration)}
                className={`cursor-pointer text-[11px] font-semibold py-2 px-3 rounded-md border transition-all ${
                  activeDuration === duration
                    ? "bg-accent-primary text-on-accent border-accent-primary"
                    : "bg-brand-dark/40 text-text-secondary border-brand-border hover:text-text-primary hover:bg-brand-hover"
                }`}
              >
                {duration}
                <span className="ml-1.5 opacity-70">
                  ({form.durations[duration].length})
                </span>
              </button>
            ))}
          </div>

          <CurriculumEditor
            duration={activeDuration}
            modules={form.durations[activeDuration]}
            onChange={(modules) => setDurationModules(activeDuration, modules)}
            disabled={saving}
          />
        </section>

        <div className="flex gap-3 pt-2">

          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="flex-1 cursor-pointer font-semibold py-2.5 rounded-lg text-xs bg-brand-border border border-brand-border text-text-secondary hover:bg-brand-border-hover hover:text-text-primary transition-all disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex-1 cursor-pointer font-semibold py-2.5 border-none rounded-lg text-xs bg-accent-primary text-on-accent hover:bg-accent-primary-hover hover:shadow-lg hover:shadow-accent-primary/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 className="animate-spin" size={14} />
                {mode === "edit" ? "Saving..." : "Creating..."}
              </>
            ) : mode === "edit" ? (
              "Save Changes"
            ) : (
              "Create Course"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
