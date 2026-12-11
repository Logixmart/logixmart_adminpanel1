import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import {
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { Login } from "./pages/Login";
import { DashboardLayout } from "./components/layout/DashboardLayout";
import { PageLoading } from "./components/ui";
import {
  logoutAdmin,
  displayNameFromEmail,
  type LoginSession,
} from "./api/admin";
import {
  ensureValidSession,
  setSessionExpiredHandler,
} from "./api/authInterceptor";
import {
  ADMIN_NAME_STORAGE_KEY,
  ADMIN_ROLE_STORAGE_KEY,
  clearAuthSession,
  getAccessToken,
  getRefreshToken,
  isSuperAdmin,
} from "./utils/auth";
import AdminsManagement from "./pages/Admins/AdminsManagement";



const AdminDetails = lazy(() =>
  import("./pages/AdminDetails").then((m) => ({ default: m.AdminDetails })),
);
const BlogsManagement = lazy(() =>
  import("./pages/Blogs/BlogsManagement").then((m) => ({
    default: m.BlogsManagement,
  })),
);
const JobsManagement = lazy(() => import("./pages/Jobs/JobsManagement"));
const JobApplicationsManagement = lazy(
  () => import("./pages/JobApplications/JobApplicationsManagement"),
);
const CoursesManagement = lazy(() => import("./pages/Courses/CoursesManagement"));
const CourseApplicationsManagement = lazy(
  () => import("./pages/CourseApplications/CourseApplicationsManagement"),
);
const QueryManagement = lazy(() => import("./pages/Query/QueryManagement"));
const WorkManagement = lazy(() => import("./pages/Ourwork/WorkManagement"));
const ClientReviewsManagement = lazy(
  () => import("./pages/ClientReviews/ClientReviewsManagement"),
);

const emptyAdminInfo = {
  name: "",
  email: "",
  role: "",
  lastLogin: "",
};

function readStoredAdminInfo() {
  const email = localStorage.getItem("logixmart_admin_email") || "";
  if (!email || !(getAccessToken() || getRefreshToken())) return null;

  return {
    ...emptyAdminInfo,
    email,
    name:
      localStorage.getItem(ADMIN_NAME_STORAGE_KEY) ||
      displayNameFromEmail(email),
    role: localStorage.getItem(ADMIN_ROLE_STORAGE_KEY) || "",
    lastLogin: "",
  };
}

function ProtectedRoutes({
  isAuthenticated,
  isRestoringSession,
}: {
  isAuthenticated: boolean;
  isRestoringSession: boolean;
}) {
  const location = useLocation();

  if (isRestoringSession) {
    return <PageLoading message="Restoring session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

function RoleHomeRedirect({ role }: { role: string | null | undefined }) {
  return <Navigate to={isSuperAdmin(role) ? "/admins" : "/blogs"} replace />;
}

function SuperAdminRoute({ role }: { role: string | null | undefined }) {
  return isSuperAdmin(role) ? <Outlet /> : <RoleHomeRedirect role={role} />;
}

function App() {
  const navigate = useNavigate();
  const [adminInfo, setAdminInfo] = useState(
    () => readStoredAdminInfo() ?? emptyAdminInfo,
  );

  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(
      localStorage.getItem("logixmart_admin_email") &&
      (getAccessToken() || getRefreshToken()),
    ),
  );
  const [isRestoringSession, setIsRestoringSession] = useState(true);

  const resetSession = useCallback(() => {
    setAdminInfo(emptyAdminInfo);
    setIsAuthenticated(false);
    setIsRestoringSession(false);
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(resetSession);

    const restoreSession = async () => {
      const stored = readStoredAdminInfo();
      if (!stored) {
        setIsAuthenticated(false);
        setIsRestoringSession(false);
        return;
      }

      setAdminInfo(stored);
      setIsAuthenticated(true);

      if (!(await ensureValidSession())) {
        clearAuthSession();
        resetSession();
      } else {
        setIsRestoringSession(false);
      }
    };

    void restoreSession();
  }, [resetSession]);

  const handleUpdateAdmin = useCallback(
    (updatedInfo: Partial<typeof adminInfo>) => {
    setAdminInfo((prev) => {
      const next = { ...prev, ...updatedInfo };
      if (updatedInfo.email) {
        localStorage.setItem("logixmart_admin_email", updatedInfo.email);
      }
      if (updatedInfo.name) {
        localStorage.setItem(ADMIN_NAME_STORAGE_KEY, updatedInfo.name);
      }
      return next;
    });
    },
    [],
  );

  const handleLoginSuccess = ({
    email,
    name,
    role,
  }: LoginSession) => {
    const resolvedName = name || displayNameFromEmail(email);
    const resolvedRole = role || "ADMIN";

    localStorage.setItem(ADMIN_ROLE_STORAGE_KEY, resolvedRole);
    localStorage.setItem(ADMIN_NAME_STORAGE_KEY, resolvedName);

    setAdminInfo({
      name: resolvedName,
      email,
      role: resolvedRole,
      lastLogin: "",
    });
    setIsAuthenticated(true);
    setIsRestoringSession(false);
    navigate(isSuperAdmin(resolvedRole) ? "/admins" : "/blogs", { replace: true });
  };

  const handleLogout = async () => {
    try {
      await logoutAdmin();
    } catch (error) {
      console.error("Logout error:", error);
      clearAuthSession();
    }
    resetSession();
  };

  return (
    <Suspense fallback={<PageLoading message="Loading..." />}>
      <Routes>
        <Route
          path="/login"
          element={
            isRestoringSession ? (
              <PageLoading message="Restoring session..." />
            ) : isAuthenticated ? (
              <RoleHomeRedirect role={adminInfo.role} />
            ) : (
              <Login onLoginSuccess={handleLoginSuccess} />
            )
          }
        />
        <Route
          element={
            <ProtectedRoutes
              isAuthenticated={isAuthenticated}
              isRestoringSession={isRestoringSession}
            />
          }
        >
          <Route
            element={
              <DashboardLayout
                adminName={adminInfo.name}
                adminRole={adminInfo.role}
                onLogout={handleLogout}
              />
            }
          >
            <Route index element={<RoleHomeRedirect role={adminInfo.role} />} />
            <Route
              path="admin-details"
              element={
                <AdminDetails
                  onUpdateAdmin={handleUpdateAdmin}
                />
              }
            />
            <Route element={<SuperAdminRoute role={adminInfo.role} />}>
              <Route path="admins" element={<AdminsManagement />} />
            </Route>
            <Route path="blogs" element={<BlogsManagement />} />
            <Route path="jobs" element={<JobsManagement />} />
            <Route
              path="job-applications"
              element={<JobApplicationsManagement />}
            />
            <Route path="courses" element={<CoursesManagement />} />
            <Route
              path="course-applications"
              element={<CourseApplicationsManagement />}
            />
            <Route path="query" element={<QueryManagement />} />
            <Route
              path="client-reviews"
              element={<ClientReviewsManagement />}
            />
            <Route path="our-work" element={<WorkManagement />} />
          </Route>
        </Route>
        <Route
          path="*"
          element={
            <Navigate
              to={isAuthenticated ? (isSuperAdmin(adminInfo.role) ? "/admins" : "/blogs") : "/login"}
              replace
            />
          }
        />
      </Routes>
    </Suspense>
  );
}

export default App;
