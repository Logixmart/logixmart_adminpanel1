import React, { memo, useMemo } from "react";
import { NavLink } from "react-router-dom";
import {
  X,
  LogOut,
  FileText,
  Briefcase,
  ClipboardList,
  ClipboardCheck,
  MessageSquare,
  Star,
  Users,
  GraduationCap,
} from "lucide-react";

import { CompanyLogo } from "../ui/CompanyLogo";
import { isSuperAdmin } from "../../utils/auth";

interface SidebarProps {
  adminName: string;
  adminRole: string | null | undefined;
  onLogout: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

const MENU_ITEMS = [
  {
    path: "/admins",
    label: "Admin Accounts",
    icon: Users,
    superAdminOnly: true,
  },
  { path: "/blogs", label: "Blogs Management", icon: FileText },
  { path: "/jobs", label: "Jobs Management", icon: Briefcase },
  { path: "/job-applications", label: "Job Applications", icon: ClipboardList },
  { path: "/courses", label: "Courses Management", icon: GraduationCap },
  {
    path: "/course-applications",
    label: "Course Applications",
    icon: ClipboardCheck,
  },
  { path: "/query", label: "Query", icon: MessageSquare },
  { path: "/client-reviews", label: "Client Reviews", icon: Star },
  { path: "/our-work", label: "Our Work", icon: Briefcase },
] as const;

const getInitials = (name: string) => {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
};

export const Sidebar: React.FC<SidebarProps> = memo(
  ({
    adminName,
    adminRole,
    onLogout,
    mobileOpen,
    onMobileClose,
  }) => {
    const menuItems = useMemo(
      () =>
        MENU_ITEMS.filter(
          (item) => !("superAdminOnly" in item) || isSuperAdmin(adminRole),
        ),
      [adminRole],
    );

    return (
      <aside
        className={`fixed left-0 top-0 z-[100] flex h-dvh w-[min(86vw,280px)] flex-col border-r border-brand-border bg-brand-sidebar/95 shadow-2xl shadow-black/20 backdrop-blur-xl transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] md:sticky md:h-screen md:w-[272px] md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-18 shrink-0 items-center gap-3 border-b border-brand-border/80 px-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-brand-border bg-brand-dark/70 p-1.5 shadow-inner shadow-black/10">
            <CompanyLogo className="h-full w-full" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="whitespace-nowrap text-[15px] font-bold tracking-tight text-text-primary">
              Logix<span className="text-accent-primary">mart</span>
            </p>
            <p className="mt-0.5 whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.16em] text-text-muted">
              Admin Console
            </p>
          </div>

          <button
            type="button"
            onClick={onMobileClose}
            className="ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-transparent text-text-muted transition-colors hover:border-brand-border hover:bg-brand-hover hover:text-text-primary md:hidden"
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav
          aria-label="Admin navigation"
          className="flex min-h-0 flex-1 flex-col gap-1 overflow-x-hidden overflow-y-auto px-3 py-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:px-4 md:py-6"
        >
          <p className="mb-2 px-3 text-[9px] font-bold uppercase tracking-[0.18em] text-text-muted/75">
            Workspace
          </p>
          {menuItems.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end
              onClick={onMobileClose}
              className={({ isActive }) =>
                `group relative flex min-h-11 items-center gap-3 rounded-xl border px-3 py-2.5 text-[13px] font-medium whitespace-nowrap transition-all duration-200 ${
                  isActive
                    ? "border-accent-primary/15 bg-accent-primary/10 text-text-primary shadow-sm shadow-accent-primary/[0.04]"
                    : "border-transparent text-text-secondary hover:border-brand-border/60 hover:bg-brand-hover/70 hover:text-text-primary"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-accent-primary shadow-[0_0_10px_var(--color-accent-primary)]" />
                  )}
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors duration-200 ${
                      isActive
                        ? "bg-accent-primary/10 text-accent-primary"
                        : "text-text-muted group-hover:bg-brand-border/50 group-hover:text-text-primary"
                    }`}
                  >
                    <Icon size={18} strokeWidth={isActive ? 2.1 : 1.8} />
                  </span>
                  <span className="min-w-0 truncate">
                    {label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="shrink-0 border-t border-brand-border/80 p-3 sm:p-4">
          <div className="mb-3 flex min-w-0 items-center gap-3 rounded-xl border border-brand-border/70 bg-brand-dark/40 p-2.5">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-accent-primary/20 bg-accent-primary/10 text-[11px] font-bold text-accent-primary"
              title={adminName}
              aria-label={adminName}
            >
              {getInitials(adminName)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-text-muted">
                Signed in as
              </p>
              <p className="mt-0.5 truncate text-xs font-semibold text-text-primary" title={adminName}>
                {adminName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="group flex min-h-10 w-full items-center justify-start gap-3 rounded-xl border border-accent-danger/15 bg-accent-danger/[0.06] px-3 text-accent-danger transition-all duration-200 hover:border-accent-danger/25 hover:bg-accent-danger/10"
            title="Log out"
            aria-label="Log out"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors group-hover:bg-accent-danger/10">
              <LogOut size={16} />
            </span>
            <span className="text-xs font-semibold">Log out</span>
          </button>
        </div>
      </aside>
    );
  },
);

Sidebar.displayName = "Sidebar";
