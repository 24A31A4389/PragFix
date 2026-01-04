import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { IssuesProvider } from "@/contexts/IssuesContext";
import { Navbar } from "@/components/layout/Navbar";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import StudentPortal from "./pages/StudentPortal";
import AdminDashboard from "./pages/AdminDashboard";
import StaffPortal from "./pages/StaffPortal";
import About from "./pages/About";
import NotFound from "./pages/NotFound";

// FCM listener
import { NotificationListener } from "@/components/NotificationListener";

// Debug component to log roles clearly
function DebugRoles() {
  const { user, roles, isLoading, isRolesLoading } = useAuth();
  console.log("AUTH DEBUG =>", {
    uid: user?.uid ?? null,
    roles,
    isLoading,
    isRolesLoading,
  });
  return null;
}

const queryClient = new QueryClient();

function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles?: string[];
}) {
  const { user, roles, isLoading, isRolesLoading } = useAuth();

  // Wait until auth + roles are fully loaded
  if (isLoading || isRolesLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-accent border-t-transparent" />
      </div>
    );
  }

  // If not logged in, go to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // If email not verified, block access
  if (!user.emailVerified) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background">
        <h1 className="text-2xl font-bold text-foreground">
          Verify your email
        </h1>
        <p className="text-muted-foreground">
          Please check your inbox and click the verification link before using
          PragFix.
        </p>
        <a href="/login" className="text-accent hover:underline">
          Back to login
        </a>
      </div>
    );
  }

  // If no specific roles required, any logged-in verified user can view
  if (!allowedRoles || allowedRoles.length === 0) {
    return <>{children}</>;
  }

  // Now roles are loaded: check access
  const hasAccess = allowedRoles.some((role) =>
    roles.includes(role as (typeof roles)[number])
  );

  if (!hasAccess) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background">
        <h1 className="text-2xl font-bold text-foreground">Access Denied</h1>
        <p className="text-muted-foreground">
          You don&apos;t have permission to view this page.
        </p>
        <a href="/" className="text-accent hover:underline">
          Go back home
        </a>
      </div>
    );
  }

  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRoles={["student"]}>
            <StudentPortal />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/staff"
        element={
          <ProtectedRoute allowedRoles={["staff"]}>
            <StaffPortal />
          </ProtectedRoute>
        }
      />
      <Route
        path="/about"
        element={
          <ProtectedRoute>
            <About />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <IssuesProvider>
          {/* FCM listener mounted once, has access to auth + toast */}
          <NotificationListener />
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Navbar />
            {/* Debug auth roles in console */}
            <DebugRoles />
            <AppRoutes />
          </BrowserRouter>
        </IssuesProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
