import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  CalendarClock,
  CalendarDays,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  Hash,
  Hourglass,
  Link2,
  ListChecks,
  Loader2,
  Mail,
  MapPin,
  MessageSquareQuote,
  Phone,
  ShieldCheck,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import {
  downloadJobApplicationResume,
  getJobApplicationById,
  updateJobApplicationStatus,
  type JobApplication,
  type JobApplicationStatus,
} from "../../api/jobApplication";
import { axiosMessage } from "../../api/http";
import { triggerBlobDownload } from "../../utils/auth";
import { formatDate } from "../../utils/format";
import { formatJobNumber } from "../../utils/jobNumber";

const STATUS_OPTIONS: { value: JobApplicationStatus; label: string }[] = [
  { value: "PENDING", label: "Pending" },
  { value: "REVIEWING", label: "Reviewing" },
  { value: "SHORTLISTED", label: "Shortlisted" },
  { value: "INTERVIEW", label: "Interview" },
  { value: "SELECTED", label: "Selected" },
  { value: "REJECTED", label: "Rejected" },
];

interface StatusVisual {
  icon: LucideIcon;
  dotClass: string;
  iconClass: string;
  selectedClass: string;
  radioClass: string;
}

const STATUS_VISUALS: Record<JobApplicationStatus, StatusVisual> = {
  PENDING: {
    icon: Hourglass,
    dotClass: "bg-accent-info",
    iconClass: "border-accent-info/20 bg-accent-info/10 text-accent-info",
    selectedClass: "border-accent-info/40 bg-accent-info/10",
    radioClass: "border-accent-info bg-accent-info/10 text-accent-info",
  },
  REVIEWING: {
    icon: Eye,
    dotClass: "bg-accent-primary",
    iconClass:
      "border-accent-primary/20 bg-accent-primary/10 text-accent-primary",
    selectedClass: "border-accent-primary/40 bg-accent-primary/10",
    radioClass:
      "border-accent-primary bg-accent-primary/10 text-accent-primary",
  },
  SHORTLISTED: {
    icon: ListChecks,
    dotClass: "bg-accent-secondary",
    iconClass:
      "border-accent-secondary/20 bg-accent-secondary/10 text-accent-secondary",
    selectedClass: "border-accent-secondary/40 bg-accent-secondary/10",
    radioClass:
      "border-accent-secondary bg-accent-secondary/10 text-accent-secondary",
  },
  INTERVIEW: {
    icon: CalendarClock,
    dotClass: "bg-warning",
    iconClass: "border-warning/20 bg-warning/10 text-warning",
    selectedClass: "border-warning/40 bg-warning/10",
    radioClass: "border-warning bg-warning/10 text-warning",
  },
  SELECTED: {
    icon: CheckCircle2,
    dotClass: "bg-success",
    iconClass: "border-success/20 bg-success/10 text-success",
    selectedClass: "border-success/40 bg-success/10",
    radioClass: "border-success bg-success/10 text-success",
  },
  REJECTED: {
    icon: XCircle,
    dotClass: "bg-accent-danger",
    iconClass:
      "border-accent-danger/20 bg-accent-danger/10 text-accent-danger",
    selectedClass: "border-accent-danger/40 bg-accent-danger/10",
    radioClass:
      "border-accent-danger bg-accent-danger/10 text-accent-danger",
  },
};

export interface JobApplicationDetailsProps {
  applicationId: string;
  onBack: (shouldRefresh: boolean) => void;
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex w-fit cursor-pointer items-center gap-2 rounded-lg border border-brand-border bg-brand-card/40 px-3 py-2 text-[11px] font-semibold text-text-secondary transition-colors hover:border-brand-border-hover hover:bg-brand-hover hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/40"
    >
      <ArrowLeft
        size={14}
        className="transition-transform duration-200 group-hover:-translate-x-0.5"
      />
      Back to applications
    </button>
  );
}

function ContactItem({
  icon: Icon,
  label,
  className = "",
  children,
}: {
  icon: LucideIcon;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`flex min-w-0 items-center gap-3 rounded-xl border border-brand-border/70 bg-brand-dark/20 px-3.5 py-3 transition-colors hover:border-brand-border-hover hover:bg-brand-hover/20 ${className}`}
    >
      <span
        aria-hidden="true"
        className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-brand-border/80 bg-brand-card/80 text-text-muted"
      >
        <Icon size={14} />
      </span>
      <div className="min-w-0">
        <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-text-muted">
          {label}
        </span>
        <span className="mt-0.5 block break-words text-xs font-semibold leading-snug text-text-primary">
          {children}
        </span>
      </div>
    </div>
  );
}

function InfoCard({
  icon: Icon,
  label,
  value,
  className = "",
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div
      className={`flex min-w-0 items-start gap-3 rounded-xl border border-brand-border/80 bg-brand-dark/25 p-4 transition-colors hover:border-brand-border-hover hover:bg-brand-hover/25 ${className}`}
    >
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-accent-primary/15 bg-accent-primary/10 text-accent-primary"
      >
        <Icon size={16} />
      </span>
      <div className="min-w-0">
        <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-text-muted">
          {label}
        </span>
        <span className="mt-1 block break-words text-sm font-semibold leading-snug text-text-primary">
          {value}
        </span>
      </div>
    </div>
  );
}

function LinkCard({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  href?: string | null;
}) {
  const content = (
    <>
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-accent-primary/15 bg-accent-primary/10 text-accent-primary"
      >
        <Icon size={16} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-text-muted">
          {label}
        </span>
        <span
          className={`mt-1 block break-all text-xs font-semibold leading-snug ${
            href ? "text-accent-primary" : "text-text-muted"
          }`}
        >
          {value}
        </span>
      </span>
      {href ? (
        <ExternalLink
          aria-hidden="true"
          size={14}
          className="shrink-0 text-text-muted transition-colors group-hover:text-accent-primary"
        />
      ) : null}
    </>
  );

  const baseClass =
    "group flex min-w-0 items-center gap-3 rounded-xl border border-brand-border/80 bg-brand-dark/25 p-4 transition-colors";

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`${baseClass} hover:border-accent-primary/30 hover:bg-accent-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/40`}
      >
        {content}
      </a>
    );
  }

  return <div className={baseClass}>{content}</div>;
}

export default function JobApplicationDetails({
  applicationId,
  onBack,
}: JobApplicationDetailsProps) {
  const [application, setApplication] = useState<JobApplication | null>(null);
  const [status, setStatus] = useState<JobApplicationStatus>("PENDING");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [downloadingResume, setDownloadingResume] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadApplication = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getJobApplicationById(applicationId);
      setApplication(data);
      setStatus(data.status);
    } catch (err: unknown) {
      setError(axiosMessage(err, "Failed to load application details."));
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    void loadApplication();
  }, [loadApplication]);

  const handleUpdateStatus = async () => {
    if (!application) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await updateJobApplicationStatus(application.id, status);
      setApplication(updated);
      setStatus(updated.status);
      setSuccess("Application status updated successfully.");
      setTimeout(() => setSuccess(null), 4000);
    } catch (err: unknown) {
      setError(axiosMessage(err, "Failed to update status."));
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadResume = async () => {
    if (!application?.resumeUrl) return;
    setDownloadingResume(true);
    setError(null);
    try {
      const { blob, filename } = await downloadJobApplicationResume(
        application.id,
      );
      if (blob.type.includes("pdf")) {
        const url = URL.createObjectURL(blob);
        const tab = window.open(url, "_blank", "noopener");
        if (!tab) {
          triggerBlobDownload(blob, filename);
        }
        window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
      } else {
        triggerBlobDownload(blob, filename);
      }
    } catch (err: unknown) {
      setError(
        axiosMessage(
          err,
          err instanceof Error ? err.message : "Failed to download resume.",
        ),
      );
    } finally {
      setDownloadingResume(false);
    }
  };

  if (loading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex w-full flex-1 flex-col items-center justify-center gap-4 py-24"
      >
        <span className="flex size-12 items-center justify-center rounded-2xl border border-accent-primary/20 bg-accent-primary/10">
          <Loader2 className="animate-spin text-accent-primary" size={22} />
        </span>
        <div className="flex flex-col items-center gap-1">
          <span className="text-sm font-semibold text-text-primary">
            Loading application
          </span>
          <span className="text-xs text-text-muted">
            Preparing applicant details...
          </span>
        </div>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="mx-auto flex w-full max-w-[720px] animate-fade-in flex-col gap-6">
        <BackButton onClick={() => onBack(false)} />
        <div className="glass-panel flex flex-col items-center gap-4 p-8 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl border border-accent-danger/20 bg-accent-danger/10 text-accent-danger">
            <AlertCircle size={22} />
          </span>
          <div className="flex flex-col gap-1">
            <h1 className="text-lg font-bold tracking-tight text-text-primary">
              Application unavailable
            </h1>
            <p className="max-w-md text-xs leading-relaxed text-text-muted">
              {error || "Application not found."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const initials =
    (application.applicantName || "?")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase() || "?";
  const dirty = status !== application.status;
  const currentStatusLabel =
    STATUS_OPTIONS.find((option) => option.value === application.status)
      ?.label ?? application.status;
  const hasResume = Boolean(application.resumeUrl);
console.log("job number",application.job)
  return (
    <div className="mx-auto flex w-full max-w-[1180px] animate-fade-in flex-col gap-6">
      <header className="flex flex-col gap-5">
        <BackButton onClick={() => onBack(true)} />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-accent-primary">
              Job applications
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
              Application details
            </h1>
            <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-text-muted sm:text-[13px]">
              Review the candidate&apos;s profile, job information, and current
              application stage.
            </p>
          </div>

          <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-brand-border bg-brand-card/60 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-text-secondary sm:self-auto">
            <span className="sr-only">Current status: </span>
            <span
              aria-hidden="true"
              className={`size-1.5 rounded-full ${STATUS_VISUALS[application.status].dotClass}`}
            />
            {currentStatusLabel}
          </span>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-accent-danger/25 bg-accent-danger/10 px-4 py-3 text-xs font-semibold text-accent-danger"
        >
          <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border border-accent-danger/20 bg-accent-danger/10">
            <AlertCircle size={14} />
          </span>
          <span className="min-w-0 break-words">{error}</span>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-accent-secondary/25 bg-accent-secondary/10 px-4 py-3 text-xs font-semibold text-accent-secondary"
        >
          <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border border-accent-secondary/20 bg-accent-secondary/10">
            <CheckCircle2 size={14} />
          </span>
          <span className="min-w-0 break-words">{success}</span>
        </div>
      )}

      <section className="glass-panel relative overflow-hidden p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-accent-primary/10 blur-3xl"
        />

        <div className="relative flex flex-col gap-5">
          <div className="flex min-w-0 items-center gap-4">
            <div className="relative shrink-0">
              <div
                aria-hidden="true"
                className="flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-primary via-primary to-secondary text-2xl font-bold uppercase tracking-tight text-on-accent shadow-lg shadow-accent-primary/20 ring-1 ring-on-accent/20 sm:size-20 sm:text-3xl"
              >
                {initials}
              </div>
              <span
                aria-hidden="true"
                className="absolute -bottom-1 -right-1 flex size-6 items-center justify-center rounded-full border border-brand-border bg-brand-card text-accent-secondary shadow-sm"
              >
                <BadgeCheck size={13} />
              </span>
            </div>

            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-text-muted">
                Applicant
              </p>
              <h2 className="mt-1 break-words text-lg font-bold leading-tight tracking-tight text-text-primary sm:text-xl">
                {application.applicantName}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 border-t border-brand-border/70 pt-5 sm:grid-cols-2 lg:grid-cols-3">
            <ContactItem icon={Mail} label="Email">
              {application.email}
            </ContactItem>
            <ContactItem icon={Phone} label="Phone">
              {application.phone || "Not provided"}
            </ContactItem>
            <ContactItem
              icon={CalendarDays}
              label="Applied on"
              className="sm:col-span-2 lg:col-span-1"
            >
              {formatDate(application.createdAt)}
            </ContactItem>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="order-2 flex min-w-0 flex-col gap-5 lg:order-1">
          <section className="glass-panel min-w-0 p-5 sm:p-6 lg:p-7">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex size-8 items-center justify-center rounded-lg border border-accent-primary/15 bg-accent-primary/10 text-accent-primary"
              >
                <Briefcase size={15} />
              </span>
              <h2 className="text-[10px] font-bold uppercase tracking-[0.16em] text-text-muted">
                Job information
              </h2>
            </div>

            <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.12em] text-text-muted">
              Applying for
            </p>
            <h3 className="mt-1.5 break-words text-xl font-bold leading-snug tracking-tight text-text-primary sm:text-2xl">
              {application.job?.title || "—"}
            </h3>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <InfoCard
                icon={MapPin}
                label="Location"
                value={application.job?.location || "—"}
              />
              <InfoCard
                icon={Hash}
                label="Job Number"
                value={formatJobNumber(application.job?.jobNumber) || "—"}
              />
            </div>
          </section>

          <section className="glass-panel min-w-0 p-5 sm:p-6 lg:p-7">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-accent-primary/15 bg-accent-primary/10 text-accent-primary"
              >
                <FileText size={16} />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-text-primary">
                  Application materials
                </h2>
                <p className="mt-0.5 text-[11px] text-text-muted">
                  Links and documents shared by the candidate
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <LinkCard
                icon={Globe}
                label="Portfolio"
                value={application.portfolioUrl || "—"}
                href={application.portfolioUrl}
              />
              <LinkCard
                icon={Link2}
                label="LinkedIn"
                value={application.linkedinUrl || "—"}
                href={application.linkedinUrl}
              />
            </div>

            <div className="mt-3 flex flex-col gap-3 rounded-xl border border-brand-border/80 bg-brand-dark/25 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-accent-primary/15 bg-accent-primary/10 text-accent-primary"
                >
                  <FileText size={16} />
                </span>
                <div className="min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-text-muted">
                    Resume
                  </span>
                  <span
                    className={`mt-1 block text-xs font-semibold leading-snug ${
                      hasResume ? "text-text-primary" : "text-text-muted"
                    }`}
                  >
                    {hasResume
                      ? "Uploaded with the application"
                      : "No resume uploaded."}
                  </span>
                </div>
              </div>

              {hasResume ? (
                <button
                  type="button"
                  onClick={handleDownloadResume}
                  disabled={downloadingResume}
                  className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-accent-primary/20 bg-accent-primary/10 px-3 text-[11px] font-semibold text-accent-primary transition-colors hover:border-accent-primary/30 hover:bg-accent-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/40 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {downloadingResume ? (
                    <>
                      <Loader2 className="animate-spin" size={13} />
                      Opening...
                    </>
                  ) : (
                    <>
                      <FileText size={13} />
                      View Resume
                      <Download size={12} />
                    </>
                  )}
                </button>
              ) : null}
            </div>
          </section>

          <section className="glass-panel min-w-0 p-5 sm:p-6 lg:p-7">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-accent-primary/15 bg-accent-primary/10 text-accent-primary"
              >
                <MessageSquareQuote size={16} />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-text-primary">
                  Cover letter
                </h2>
                <p className="mt-0.5 text-[11px] text-text-muted">
                  Included with the application
                </p>
              </div>
            </div>

            <blockquote className="mt-4 rounded-xl border border-brand-border/70 bg-brand-dark/30 px-4 py-4 sm:px-5 sm:py-5">
              <p
                className={`max-w-prose whitespace-pre-wrap break-words text-[13px] leading-7 ${
                  application.coverLetter
                    ? "text-text-secondary"
                    : "italic text-text-muted"
                }`}
              >
                {application.coverLetter ||
                  "No cover letter was included with this application."}
              </p>
            </blockquote>
          </section>
        </div>

        <aside className="order-1 min-w-0 lg:order-2 lg:sticky lg:top-6">
          <section aria-busy={saving} className="glass-panel overflow-hidden">
            <div className="flex items-center gap-3 border-b border-brand-border/70 p-5">
              <span
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-accent-primary/15 bg-accent-primary/10 text-accent-primary"
              >
                <ShieldCheck size={17} />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-text-primary">
                  Application status
                </h2>
                <p className="mt-0.5 text-[11px] text-text-muted">
                  Select a stage and save your changes.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-4 p-5">
              <fieldset
                disabled={saving}
                className={`min-w-0 transition-opacity ${
                  saving ? "pointer-events-none opacity-60" : ""
                }`}
              >
                <legend className="sr-only">Application status</legend>
                <div className="flex flex-col gap-2">
                  {STATUS_OPTIONS.map((option) => {
                    const selected = option.value === status;
                    const visual = STATUS_VISUALS[option.value];
                    const OptionIcon = visual.icon;

                    return (
                      <label
                        key={option.value}
                        className={`group relative flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 transition-all duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent-primary/40 ${
                          selected
                            ? visual.selectedClass
                            : "border-brand-border/80 bg-transparent hover:border-brand-border-hover hover:bg-brand-hover/30"
                        }`}
                      >
                        <input
                          type="radio"
                          name="job-application-status"
                          value={option.value}
                          checked={selected}
                          onChange={() => setStatus(option.value)}
                          disabled={saving}
                          className="sr-only"
                        />

                        <span
                          aria-hidden="true"
                          className={`flex size-8 shrink-0 items-center justify-center rounded-lg border ${visual.iconClass}`}
                        >
                          <OptionIcon size={15} />
                        </span>

                        <span className="min-w-0 flex-1 truncate text-xs font-semibold text-text-primary">
                          {option.label}
                        </span>

                        {option.value === application.status && (
                          <span className="shrink-0 rounded-md border border-brand-border bg-brand-card/80 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-text-muted">
                            Current
                          </span>
                        )}

                        <span
                          aria-hidden="true"
                          className={`flex size-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                            selected
                              ? visual.radioClass
                              : "border-brand-border-hover text-transparent"
                          }`}
                        >
                          {selected && <Check size={10} strokeWidth={3} />}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="flex flex-col gap-2 border-t border-brand-border/70 pt-4">
                <button
                  type="button"
                  onClick={handleUpdateStatus}
                  disabled={saving || !dirty}
                  aria-busy={saving}
                  className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-none bg-accent-primary px-4 text-xs font-bold text-on-accent shadow-lg shadow-accent-primary/20 transition-all duration-200 hover:bg-accent-primary-hover hover:shadow-accent-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-brand-dark disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
                >
                  {saving ? (
                    <>
                      <Loader2 className="animate-spin" size={14} />
                      Updating...
                    </>
                  ) : (
                    <>
                      <Check size={14} />
                      Update Status
                    </>
                  )}
                </button>

                <p
                  className={`text-center text-[10px] leading-relaxed ${
                    dirty
                      ? "font-semibold text-accent-primary"
                      : "text-text-muted"
                  }`}
                >
                  {dirty
                    ? "You have unsaved status changes."
                    : "Select a different status to enable the update."}
                </p>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
