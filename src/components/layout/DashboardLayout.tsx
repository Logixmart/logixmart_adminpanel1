import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Navbar } from "./Navbar";

interface DashboardLayoutProps {
  adminName: string;
  adminRole: string | null | undefined;
  onLogout: () => void;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  adminName,
  adminRole,
  onLogout,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen w-full bg-brand-sidebar overflow-hidden">
      <Sidebar
        adminName={adminName}
        adminRole={adminRole}
        onLogout={onLogout}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-[95] bg-overlay md:hidden cursor-default"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
        />
      )}

      <div className="flex flex-col flex-1 min-w-0 h-screen">
        {/* Sticky Header */}
        <header className="sticky top-0 z-40 shrink-0">
          <Navbar onMenuClick={() => setMobileOpen(true)} adminName={adminName} />
        </header>

        {/* Only Main Content Scrolls */}
        <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-3 sm:p-8 bg-brand-sidebar flex flex-col">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
