import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, Sun, Moon } from "lucide-react";
import { checkServerHealth } from "../../api/admin";
import { useTheme } from "../../theme";
import { getPageMeta } from "../../config/pageMeta";

export const Navbar = ({
  onMenuClick,
  adminName,
}: {
  onMenuClick: () => void;
  adminName: string;
}) => {
  const { isDark, toggleTheme } = useTheme();
  const [isOnline, setIsOnline] = useState<boolean | null>(null);
  const { pathname } = useLocation();
  const route = pathname.split("/").filter(Boolean)[0] || "admin-details";
  const { title, description } = getPageMeta(route);

  useEffect(() => {
    let active = true;
    const check = () =>
      checkServerHealth()
        .then((h) => active && setIsOnline(h.success && h.status === "UP"))
        .catch(() => active && setIsOnline(false));
    check();
    const id = setInterval(check, 30_000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  const status =
    isOnline === null
      ? { dot: "bg-text-muted", label: "Checking connection..." }
      : isOnline
        ? {
            dot: "bg-accent-secondary text-accent-secondary shadow-[0_0_8px_currentColor]",
            label: "Server is online",
          }
        : {
            dot: "bg-accent-danger text-accent-danger shadow-[0_0_8px_currentColor]",
            label: "Server is offline",
          };

  const themeLabel = isDark ? "Switch to light mode" : "Switch to dark mode";
  const avatarInitial = adminName.trim().charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-[90] flex min-h-[64px] items-center justify-between gap-3 border-b border-brand-border/80 bg-brand-sidebar px-3 py-2.5 pt-[max(0.625rem,env(safe-area-inset-top,0px))] sm:min-h-[72px] sm:gap-6 sm:px-6 lg:px-8">
      <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-brand-border bg-brand-dark/40 text-text-secondary transition-colors hover:border-brand-border-hover hover:bg-brand-hover hover:text-text-primary md:hidden"
          aria-label="Open navigation menu"
        >
          <Menu size={19} />
        </button>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="truncate text-sm font-bold leading-tight tracking-tight text-text-primary sm:text-lg">
            {title}
          </h2>
          <p className="hidden truncate text-xs text-text-muted sm:block">
            {description}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={toggleTheme}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-transparent text-text-secondary transition-colors hover:border-brand-border hover:bg-brand-hover hover:text-accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/40 sm:h-10 sm:w-10"
          aria-label={themeLabel}
          title={themeLabel}
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <div className="hidden h-7 w-px bg-brand-border sm:block" />
        <Link
          to="/admin-details"
          aria-label="Open admin profile"
          className="group flex max-w-[min(52vw,260px)] cursor-pointer items-center gap-2 rounded-xl border border-brand-border/80 bg-brand-dark/45 py-1 pl-1 pr-2.5 transition-all duration-200 hover:border-brand-border-hover hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/40 sm:gap-2.5 sm:rounded-2xl sm:py-1.5 sm:pl-1.5 sm:pr-3"
        >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-accent-primary/25 bg-accent-primary/10 text-sm font-bold text-accent-primary transition-colors group-hover:bg-accent-primary/15 sm:h-9 sm:w-9 sm:rounded-xl">
              {avatarInitial}
            </div>
            <span
              className="max-w-[100px] truncate text-[11px] font-semibold text-text-primary sm:max-w-[170px] sm:text-xs"
              title={adminName}
            >
              {adminName}
            </span>
            <span
              className={`h-2 w-2 shrink-0 rounded-full transition-all duration-300 ${status.dot}`}
              title={status.label}
              aria-label={status.label}
            />
        </Link>
      </div>
    </header>
  );
};
