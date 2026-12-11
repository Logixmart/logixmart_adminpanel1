import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  KeyRound,
  Laptop,
  LoaderCircle,
  Mail,
  Minus,
  Pencil,
  Shield,
  ShieldCheck,
  UserRound,
  XCircle,
} from "lucide-react";
import { Modal } from "../components/ui/Modal";
import { DropdownArrow, ErrorBanner, PageLoading } from "../components/ui";
import {
  adminProfileErrorMessage,
  changeAdminPassword,
  getAdminProfile,
  getLoginHistory,
  updateAdminProfile,
  type AdminProfile,
  type LoginHistoryEntry,
} from "../api/adminProfile";
import { formatAdminLastLogin } from "../utils/format";

interface AdminDetailsProps {
  onUpdateAdmin?: (updated: Pick<AdminProfile, "name" | "email">) => void;
}

const LOGIN_HISTORY_RANGES = [7, 30, 60, 90] as const;
type LoginHistoryDays = (typeof LOGIN_HISTORY_RANGES)[number];

const inputClass =
  "w-full rounded-lg border border-brand-border bg-brand-dark/60 px-4 py-3 text-sm text-text-primary outline-none transition placeholder:text-text-muted/70 focus:border-accent-primary focus:ring-2 focus:ring-accent-primary-glow";
const labelClass = "text-xs font-medium text-text-muted";
const secondaryBtn =
  "rounded-lg border border-brand-border bg-brand-dark/40 px-5 py-2.5 text-sm font-semibold text-text-secondary transition hover:bg-brand-hover hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-60";
const primaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-accent-primary px-5 py-2.5 text-sm font-semibold text-on-accent transition hover:bg-accent-primary-hover disabled:cursor-not-allowed disabled:opacity-70";

type PasswordField = "currentPassword" | "newPassword" | "confirmPassword";
type PasswordFormState = Record<PasswordField, string>;
type VisibilityState = Record<PasswordField, boolean>;

const initialPasswordForm: PasswordFormState = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};
const initialVisibility: VisibilityState = {
  currentPassword: false,
  newPassword: false,
  confirmPassword: false,
};

const passwordFields: {
  key: PasswordField;
  label: string;
  autoComplete: string;
}[] = [
  {
    key: "currentPassword",
    label: "Current password",
    autoComplete: "current-password",
  },
  { key: "newPassword", label: "New password", autoComplete: "new-password" },
  {
    key: "confirmPassword",
    label: "Confirm new password",
    autoComplete: "new-password",
  },
];

const permissions = (canManage: boolean) => [
  { label: "View dashboard and reports", allowed: true },
  { label: "Manage users and content", allowed: true },
  { label: "Update workspace settings", allowed: true },
  { label: "Manage other admins", allowed: canManage },
];

const describeDevice = () => {
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  const os = /Windows/.test(ua)
    ? "Windows"
    : /Android/.test(ua)
      ? "Android"
      : /iPhone|iPad/.test(ua)
        ? "iOS"
        : /Mac/.test(ua)
          ? "macOS"
          : /Linux/.test(ua)
            ? "Linux"
            : "Unknown device";
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /Firefox/.test(ua)
      ? "Firefox"
      : /Chrome/.test(ua)
        ? "Chrome"
        : /Safari/.test(ua)
          ? "Safari"
          : "Browser";
  return `${browser} on ${os}`;
};

const SideCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}> = ({ icon, title, children }) => (
  <section className="glass-panel rounded-2xl border border-brand-border/80 p-5 shadow-lg shadow-black/10 sm:p-6">
    <div className="mb-4 flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-primary/10 text-accent-primary">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-text-primary">{title}</h3>
    </div>
    {children}
  </section>
);

/* A single read-only row: icon, label, value */
const InfoRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}> = ({ icon, label, children }) => (
  <div className="flex items-center gap-4 px-5 py-4 sm:px-7">
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-hover/50 text-text-secondary">
      {icon}
    </div>
    <div className="min-w-0 flex-1">
      <p className={labelClass}>{label}</p>
      <div className="mt-0.5 wrap-break-word text-sm font-semibold text-text-primary">
        {children}
      </div>
    </div>
  </div>
);

export const AdminDetails: React.FC<AdminDetailsProps> = ({
  onUpdateAdmin,
}) => {
  const [adminInfo, setAdminInfo] = useState<AdminProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [profileFormError, setProfileFormError] = useState("");
  const [isProfileSaving, setIsProfileSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState(initialPasswordForm);
  const [visibility, setVisibility] = useState(initialVisibility);
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);
  const [passwordSubmitError, setPasswordSubmitError] = useState("");
  const [passwordSubmitSuccess, setPasswordSubmitSuccess] = useState("");
  const [isPasswordSubmitting, setIsPasswordSubmitting] = useState(false);
  const [loginHistory, setLoginHistory] = useState<LoginHistoryEntry[]>([]);
  const [loginHistoryDays, setLoginHistoryDays] =
    useState<LoginHistoryDays>(30);
  const [loginHistoryLoading, setLoginHistoryLoading] = useState(false);
  const [loginHistoryError, setLoginHistoryError] = useState("");
  const profileSuccessTimer = useRef<number | null>(null);
  const loginHistoryRequestId = useRef(0);

  const loadProfile = useCallback(async () => {
    setProfileLoading(true);
    setProfileError("");
    try {
      const profile = await getAdminProfile();
      setAdminInfo(profile);
      setName(profile.name);
      setEmail(profile.email);
      onUpdateAdmin?.({ name: profile.name, email: profile.email });
    } catch (error: unknown) {
      setProfileError(
        adminProfileErrorMessage(error, "Unable to load your admin profile."),
      );
    } finally {
      setProfileLoading(false);
    }
  }, [onUpdateAdmin]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    return () => {
      if (profileSuccessTimer.current !== null) {
        window.clearTimeout(profileSuccessTimer.current);
      }
    };
  }, []);

  const normalizedRole = adminInfo?.role
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");
  const isSuperAdmin = normalizedRole === "SUPER_ADMIN";

  const loadLoginHistory = useCallback(async () => {
    if (!isSuperAdmin) {
      setLoginHistory([]);
      setLoginHistoryError("");
      return;
    }

    const requestId = ++loginHistoryRequestId.current;
    setLoginHistoryLoading(true);
    setLoginHistoryError("");
    try {
      const entries = await getLoginHistory(loginHistoryDays);
      if (requestId === loginHistoryRequestId.current) {
        setLoginHistory(entries);
      }
    } catch (error: unknown) {
      if (requestId === loginHistoryRequestId.current) {
        setLoginHistory([]);
        setLoginHistoryError(
          adminProfileErrorMessage(error, "Unable to load login history."),
        );
      }
    } finally {
      if (requestId === loginHistoryRequestId.current) {
        setLoginHistoryLoading(false);
      }
    }
  }, [isSuperAdmin, loginHistoryDays]);

  useEffect(() => {
    void loadLoginHistory();
  }, [loadLoginHistory]);

  const stats = useMemo(() => {
    if (!adminInfo) return [];
    return [
      { label: "Role", value: adminInfo.role, icon: <Shield size={17} /> },
      { label: "Status", value: "Active", icon: <ShieldCheck size={17} /> },
      {
        label: "Last login",
        value: formatAdminLastLogin(adminInfo.lastLogin),
        icon: <Clock size={17} />,
      },
      ...(isSuperAdmin
        ? [
            {
              label: `Logins (${loginHistoryDays} days)`,
              value: String(loginHistory.length),
              icon: <Laptop size={17} />,
            },
          ]
        : []),
    ];
  }, [adminInfo, isSuperAdmin, loginHistory.length, loginHistoryDays]);

  const accessPermissions = useMemo(
    () => permissions(isSuperAdmin),
    [isSuperAdmin],
  );

  const avatarInitial = useMemo(
    () => adminInfo?.name.trim().charAt(0).toUpperCase() || "?",
    [adminInfo?.name],
  );

  const resetPasswordModalState = () => {
    setPasswordForm(initialPasswordForm);
    setVisibility(initialVisibility);
    setPasswordErrors([]);
    setPasswordSubmitError("");
    setPasswordSubmitSuccess("");
    setIsPasswordSubmitting(false);
  };

  const handleClosePasswordModal = () => {
    if (isPasswordSubmitting) return;
    setIsPasswordModalOpen(false);
    resetPasswordModalState();
  };

  const handleOpenPasswordModal = () => {
    resetPasswordModalState();
    setIsPasswordModalOpen(true);
  };

  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextName = name.trim();
    const nextEmail = email.trim();
    if (!nextName || (isSuperAdmin && !nextEmail)) {
      setProfileFormError(
        isSuperAdmin ? "Name and email are required." : "Name is required.",
      );
      return;
    }

    setIsProfileSaving(true);
    setProfileFormError("");
    try {
      const updatePayload = isSuperAdmin
        ? { name: nextName, email: nextEmail }
        : { name: nextName };
      const updatedProfile = await updateAdminProfile(updatePayload);
      setAdminInfo(updatedProfile);
      setName(updatedProfile.name);
      setEmail(updatedProfile.email);
      onUpdateAdmin?.({
        name: updatedProfile.name,
        email: updatedProfile.email,
      });
    } catch (error: unknown) {
      setProfileFormError(
        adminProfileErrorMessage(error, "Unable to update your profile."),
      );
      return;
    } finally {
      setIsProfileSaving(false);
    }

    setIsEditing(false);
    setShowSuccess(true);
    if (profileSuccessTimer.current !== null) {
      window.clearTimeout(profileSuccessTimer.current);
    }
    profileSuccessTimer.current = window.setTimeout(
      () => setShowSuccess(false),
      3000,
    );
  };

  const validatePasswordForm = () => {
    const { currentPassword, newPassword, confirmPassword } = passwordForm;
    const errors: string[] = [];
    if (!currentPassword.trim()) errors.push("Current password is required.");
    if (!newPassword.trim()) errors.push("New password is required.");
    if (!confirmPassword.trim())
      errors.push("Confirm new password is required.");
    if (newPassword.trim() && newPassword.trim().length < 8)
      errors.push("New password must be at least 8 characters.");
    if (newPassword && confirmPassword && newPassword !== confirmPassword)
      errors.push("New password and confirmation do not match.");
    if (currentPassword && newPassword && currentPassword === newPassword)
      errors.push("New password must be different from current password.");
    return errors;
  };

  const handlePasswordSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setPasswordSubmitError("");
    setPasswordSubmitSuccess("");

    const validationErrors = validatePasswordForm();
    if (validationErrors.length > 0) {
      setPasswordErrors(validationErrors);
      return;
    }

    setPasswordErrors([]);
    setIsPasswordSubmitting(true);

    try {
      await changeAdminPassword(passwordForm);
      setPasswordForm(initialPasswordForm);
      setVisibility(initialVisibility);
      setPasswordSubmitSuccess("Password updated successfully.");
    } catch (error: unknown) {
      setPasswordSubmitError(
        adminProfileErrorMessage(error, "Unable to change your password."),
      );
    } finally {
      setIsPasswordSubmitting(false);
    }
  };

  const handlePasswordChange = (field: PasswordField, value: string) => {
    setPasswordForm((prev) => ({ ...prev, [field]: value }));
    setPasswordErrors([]);
    setPasswordSubmitError("");
    setPasswordSubmitSuccess("");
  };

  if (profileLoading) {
    return <PageLoading message="Loading admin profile..." />;
  }

  if (profileError || !adminInfo) {
    return (
      <div className="mx-auto w-full max-w-2xl py-6">
        <ErrorBanner
          error={profileError || "Unable to load your admin profile."}
          onRetry={() => void loadProfile()}
          retryLabel="Retry"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 pb-6 animate-fade-in">
      <div
        className={`grid grid-cols-2 gap-3 ${isSuperAdmin ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}
      >
        {stats.map(({ label, value, icon }) => (
          <div
            key={label}
            className="glass-panel flex items-center gap-3 rounded-xl border border-brand-border/80 p-4"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-primary/10 text-accent-primary">
              {icon}
            </div>
            <div className="min-w-0">
              <p className={labelClass}>{label}</p>
              <p className="truncate text-sm font-semibold text-text-primary">
                {value}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
        <div className="flex flex-col gap-4">
          <section className="glass-panel overflow-hidden rounded-2xl border border-brand-border/80 shadow-lg shadow-black/10">
            {/* Header */}
            <div className="flex flex-col gap-5 bg-linear-to-br from-accent-primary/10 via-transparent to-transparent p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
              <div className="flex min-w-0 items-center gap-4 sm:gap-5">
                <div
                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-accent-primary/30 bg-accent-primary/15 text-2xl font-bold text-accent-primary sm:h-20 sm:w-20 sm:text-3xl"
                  aria-label={`${adminInfo.name} avatar`}
                >
                  {avatarInitial}
                </div>
                <div className="min-w-0">
                  <h2 className="wrap-break-word text-xl font-bold tracking-tight text-text-primary sm:text-2xl">
                    {adminInfo.name}
                  </h2>
                  <p className="mt-0.5 break-all text-sm text-text-muted">
                    {adminInfo.email}
                  </p>
                  <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-accent-primary/20 bg-accent-primary/10 px-2.5 py-1 text-xs font-semibold text-accent-primary">
                    <Shield size={13} /> {adminInfo.role}
                  </span>
                </div>
              </div>
              {!isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-brand-border bg-brand-dark/50 px-4 py-2.5 text-xs font-semibold text-text-secondary transition hover:border-brand-border-hover hover:bg-brand-hover hover:text-text-primary"
                >
                  <Pencil size={14} /> Edit profile
                </button>
              )}
            </div>

            {showSuccess && (
              <div
                className="flex items-center gap-2 border-y border-accent-secondary/25 bg-accent-secondary/10 px-5 py-2.5 text-sm font-medium text-accent-secondary sm:px-7"
                role="status"
              >
                <CheckCircle2 size={16} /> Profile updated.
              </div>
            )}

            {/* Profile details */}
            {isEditing ? (
              <form
                onSubmit={saveProfile}
                className="flex flex-col gap-5 border-t border-brand-border p-5 sm:p-7"
              >
                <div className="flex flex-col gap-2">
                  <label className={labelClass} htmlFor="admin-name">
                    Full name
                  </label>
                  <input
                    id="admin-name"
                    type="text"
                    className={inputClass}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <span className={labelClass}>Email address</span>
                  {isSuperAdmin ? (
                    <input
                      id="admin-email"
                      type="email"
                      className={inputClass}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  ) : (
                    <p className="rounded-lg border border-brand-border bg-brand-dark/40 px-4 py-3 text-sm text-text-secondary break-all">
                      {adminInfo.email}
                    </p>
                  )}
                </div>
                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setName(adminInfo.name);
                      setEmail(adminInfo.email);
                      setProfileFormError("");
                      setIsEditing(false);
                    }}
                    disabled={isProfileSaving}
                    className={secondaryBtn}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={primaryBtn}
                    disabled={isProfileSaving}
                  >
                    {isProfileSaving ? (
                      <>
                        <LoaderCircle size={16} className="animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save changes"
                    )}
                  </button>
                </div>
                {profileFormError && (
                  <div
                    className="rounded-lg border border-accent-danger/20 bg-accent-danger/10 px-3.5 py-3 text-xs leading-5 text-accent-danger"
                    role="alert"
                  >
                    {profileFormError}
                  </div>
                )}
              </form>
            ) : (
              <div className="divide-y divide-brand-border border-t border-brand-border">
                <InfoRow icon={<UserRound size={17} />} label="Full name">
                  {adminInfo.name}
                </InfoRow>
                <InfoRow icon={<Mail size={17} />} label="Email address">
                  <span className="break-all">{adminInfo.email}</span>
                </InfoRow>
                <InfoRow icon={<Clock size={17} />} label="Last login">
                  {formatAdminLastLogin(adminInfo.lastLogin)}
                </InfoRow>

                {/* Password row: replaces the old right-side panel */}
                <button
                  type="button"
                  onClick={handleOpenPasswordModal}
                  className="group flex w-full items-center gap-4 px-5 py-4 text-left transition hover:bg-brand-hover/40 sm:px-7"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-primary/10 text-accent-primary">
                    <KeyRound size={17} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={labelClass}>Password</p>
                    <p className="mt-0.5 text-sm font-semibold text-text-primary">
                      ••••••••••
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent-primary">
                    Change password
                    <ChevronRight
                      size={15}
                      className="transition group-hover:translate-x-0.5"
                    />
                  </span>
                </button>
              </div>
            )}
          </section>
        </div>

        <div className="flex flex-col gap-4">
          <SideCard icon={<Shield size={17} />} title="Access & permissions">
            <ul className="flex flex-col gap-3">
              {accessPermissions.map(({ label, allowed }) => (
                <li key={label} className="flex items-center gap-3 text-sm">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                      allowed
                        ? "bg-accent-secondary/15 text-accent-secondary"
                        : "bg-brand-hover/60 text-text-muted"
                    }`}
                  >
                    {allowed ? <Check size={12} /> : <Minus size={12} />}
                  </span>
                  <span
                    className={
                      allowed ? "text-text-primary" : "text-text-muted"
                    }
                  >
                    {label}
                  </span>
                </li>
              ))}
            </ul>
          </SideCard>

          <SideCard icon={<Laptop size={17} />} title="Current session">
            <p className="text-sm font-semibold text-text-primary">
              {describeDevice()}
            </p>
            <p className="mt-1 text-xs text-text-muted">
              Signed in {formatAdminLastLogin(adminInfo.lastLogin)}
            </p>
          </SideCard>
        </div>
      </div>

      {isSuperAdmin && (
        <section className="glass-panel overflow-hidden rounded-2xl border border-brand-border/80 shadow-lg shadow-black/10">
          <div className="flex items-center gap-3 p-5 sm:p-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-primary/10 text-accent-primary">
              <Laptop size={17} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary">
                Login history
              </h3>
              <p className="text-xs text-text-muted">
                Everyone who signed in to the admin panel in the selected range
              </p>
            </div>
            <label className="ml-auto flex items-center gap-2 text-xs text-text-muted">
              <span className="sr-only">Login history range</span>
              <div className="relative">
                <select
                  value={loginHistoryDays}
                  onChange={(event) =>
                    setLoginHistoryDays(
                      Number(event.target.value) as LoginHistoryDays,
                    )
                  }
                  disabled={loginHistoryLoading}
                  className="appearance-none rounded-lg border border-brand-border bg-brand-dark/60 px-3 py-2 pr-10 text-xs text-text-primary outline-none focus:border-accent-primary focus:ring-2 focus:ring-accent-primary-glow"
                >
                  {LOGIN_HISTORY_RANGES.map((days) => (
                    <option key={days} value={days}>
                      Last {days} days
                    </option>
                  ))}
                </select>
                <DropdownArrow />
              </div>
            </label>
          </div>

          {loginHistoryLoading ? (
            <div className="flex items-center justify-center gap-2 border-t border-brand-border px-5 py-10 text-sm text-text-muted">
              <LoaderCircle size={16} className="animate-spin" /> Loading login
              history...
            </div>
          ) : loginHistoryError ? (
            <div
              className="flex items-start gap-2 border-t border-brand-border px-5 py-5 text-sm text-accent-danger sm:px-6"
              role="alert"
            >
              <XCircle size={16} className="mt-0.5 shrink-0" />
              <span>{loginHistoryError}</span>
            </div>
          ) : loginHistory.length === 0 ? (
            <p className="border-t border-brand-border px-5 py-10 text-center text-sm text-text-muted">
              No logins in the last {loginHistoryDays} days.
            </p>
          ) : (
            <div className="max-h-105 overflow-auto border-t border-brand-border">
              <table className="w-full min-w-140 text-left text-sm">
                <thead className="sticky top-0 z-10 bg-brand-hover/80 text-text-primary backdrop-blur">
                  <tr className="border-b border-brand-border">
                    <th className="w-[34%] px-5 py-3.5 text-[13px] font-semibold tracking-wide sm:px-6">
                      Name
                    </th>
                    <th className="w-[38%] px-5 py-3.5 text-center text-[13px] font-semibold tracking-wide">
                      Active user
                    </th>
                    <th className="w-[28%] px-5 py-3.5 text-[13px] font-semibold tracking-wide sm:px-6">
                      Login time
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border">
                  {loginHistory.map(
                    ({ id, name: userName, email: userEmail, loggedInAt }) => (
                      <tr
                        key={`${id}-${loggedInAt}`}
                        className="transition-colors hover:bg-brand-hover/30"
                      >
                        <td className="px-5 py-4 sm:px-6">
                          <span className="inline-flex items-center gap-2.5 font-semibold text-text-primary">
                            {userName}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-center text-text-muted">
                          <span className="break-all">{userEmail}</span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-text-muted sm:px-6">
                          {formatAdminLastLogin(loggedInAt)}
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <Modal
        isOpen={isPasswordModalOpen}
        onClose={handleClosePasswordModal}
        title="Change password"
        size="default"
        closeOnOverlayClick={!isPasswordSubmitting}
        closeOnEsc={!isPasswordSubmitting}
      >
        <form
          onSubmit={handlePasswordSubmit}
          className="flex flex-col gap-4"
          noValidate
        >
          <p className="text-xs leading-5 text-text-muted">
            Use a unique password you don't use anywhere else.
          </p>

          {passwordFields.map(({ key, label, autoComplete }) => (
            <div key={key} className="flex flex-col gap-2">
              <label className={labelClass} htmlFor={key}>
                {label}
              </label>
              <div className="relative">
                <input
                  id={key}
                  type={visibility[key] ? "text" : "password"}
                  className={`${inputClass} pr-12`}
                  autoComplete={autoComplete}
                  value={passwordForm[key]}
                  onChange={(e) => handlePasswordChange(key, e.target.value)}
                  disabled={isPasswordSubmitting}
                  aria-invalid={passwordErrors.length > 0}
                />
                <button
                  type="button"
                  onClick={() =>
                    setVisibility((v) => ({ ...v, [key]: !v[key] }))
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-text-muted transition hover:bg-brand-hover hover:text-text-primary disabled:opacity-60"
                  aria-label={`${visibility[key] ? "Hide" : "Show"} ${label.toLowerCase()}`}
                  disabled={isPasswordSubmitting}
                >
                  {visibility[key] ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          ))}

          <p className="rounded-lg border border-brand-border bg-brand-dark/40 px-3.5 py-3 text-xs leading-5 text-text-muted">
            At least 8 characters, different from your current password, and the
            confirmation must match.
          </p>

          {passwordErrors.length > 0 && (
            <div
              className="rounded-lg border border-accent-danger/20 bg-accent-danger/10 px-3.5 py-3 text-xs leading-5 text-accent-danger"
              role="alert"
            >
              <ul className="list-disc space-y-1 pl-4">
                {passwordErrors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            </div>
          )}

          {passwordSubmitError && (
            <div
              className="flex items-start gap-2 rounded-lg border border-accent-danger/20 bg-accent-danger/10 px-3.5 py-3 text-xs leading-5 text-accent-danger"
              role="alert"
            >
              <XCircle size={16} className="mt-0.5 shrink-0" />
              <span>{passwordSubmitError}</span>
            </div>
          )}

          {passwordSubmitSuccess && (
            <div
              className="flex items-start gap-2 rounded-lg border border-accent-secondary/25 bg-accent-secondary/10 px-3.5 py-3 text-xs leading-5 text-accent-secondary"
              role="status"
            >
              <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
              <span>{passwordSubmitSuccess}</span>
            </div>
          )}

          <div className="mt-2 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleClosePasswordModal}
              disabled={isPasswordSubmitting}
              className={secondaryBtn}
            >
              {passwordSubmitSuccess ? "Close" : "Cancel"}
            </button>
            <button
              type="submit"
              disabled={isPasswordSubmitting}
              className={primaryBtn}
            >
              {isPasswordSubmitting ? (
                <>
                  <LoaderCircle size={16} className="animate-spin" /> Saving...
                </>
              ) : (
                "Save changes"
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminDetails;
