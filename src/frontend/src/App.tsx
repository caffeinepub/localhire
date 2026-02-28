import { Layout } from "@/components/Layout";
import { Toaster } from "@/components/ui/sonner";
import { AdminPanel } from "@/pages/AdminPanel";
import { BrowseJobs } from "@/pages/BrowseJobs";
import { EmployerDashboard } from "@/pages/EmployerDashboard";
import { JobDetail } from "@/pages/JobDetail";
import { Landing } from "@/pages/Landing";
import { StudentDashboard } from "@/pages/StudentDashboard";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

// ── Root route with layout ────────────────────────────
const rootRoute = createRootRoute({
  component: () => (
    <>
      <Layout>
        <Outlet />
      </Layout>
      <Toaster richColors position="top-right" />
    </>
  ),
});

// ── Page routes ───────────────────────────────────────
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: Landing,
});

const jobsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/jobs",
  component: BrowseJobs,
});

const jobDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/jobs/$id",
  component: JobDetail,
});

const studentRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/student",
  component: StudentDashboard,
});

const employerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/employer",
  component: EmployerDashboard,
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminPanel,
});

// ── Route tree ────────────────────────────────────────
const routeTree = rootRoute.addChildren([
  indexRoute,
  jobsRoute,
  jobDetailRoute,
  studentRoute,
  employerRoute,
  adminRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
