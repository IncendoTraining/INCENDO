import type { ReactNode } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/lib/auth';
import { AppLayout } from '@/components/AppLayout';
import { PublicLayout } from '@/components/PublicLayout';
import { RequireAuth, RequireAdmin } from '@/components/guards';
import { ScrollManager } from '@/components/ScrollManager';
import { Spinner } from '@/components/ui';
import { InstallProvider } from '@/lib/installApp';
import { LandingPage } from '@/pages/Landing';
import { SignUpPage } from '@/pages/SignUp';
import { LoginPage } from '@/pages/Login';
import { ResetPasswordPage } from '@/pages/ResetPassword';
import { DashboardPage } from '@/pages/Dashboard';
import { LearnPage } from '@/pages/Learn';
import { LearnDetailPage } from '@/pages/LearnDetail';
import { PlanLibraryPage } from '@/pages/PlanLibrary';
import { PlanDetailPage } from '@/pages/PlanDetail';
import { PlanCompletePage } from '@/pages/PlanComplete';
import { MyTrainingPage } from '@/pages/MyTraining';
import { WeekPage } from '@/pages/Week';
import { SessionPage } from '@/pages/Session';
import { PdfViewerPage } from '@/pages/PdfViewer';
import { AskHenriPage } from '@/pages/AskHenri';
import { VideoMessagePage } from '@/pages/VideoMessage';
import { AccountPage } from '@/pages/Account';
import { AdminPage } from '@/pages/Admin';
import { NotFoundPage } from '@/pages/NotFound';

// Shared wrapper for pages that are free to view without an account (Learn,
// Ask Henri, Plans). A signed-in member still gets their normal app chrome
// (nav, account menu); a logged-out visitor gets the lightweight public
// header instead, since the member nav would otherwise send them straight
// to sign-up on almost every click.
function LearnLayout({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner className="h-16" />
      </div>
    );
  }
  return session ? <AppLayout>{children}</AppLayout> : <PublicLayout>{children}</PublicLayout>;
}

export default function App() {
  return (
    <AuthProvider>
      <InstallProvider>
      <BrowserRouter>
        <ScrollManager />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route
            path="/dashboard"
            element={
              <RequireAuth>
                <AppLayout><DashboardPage /></AppLayout>
              </RequireAuth>
            }
          />
          <Route
            path="/learn"
            element={
              <LearnLayout>
                <LearnPage />
              </LearnLayout>
            }
          />
          <Route
            path="/learn/:contentId"
            element={
              <LearnLayout>
                <LearnDetailPage />
              </LearnLayout>
            }
          />
          <Route
            path="/plans"
            element={
              <LearnLayout>
                <PlanLibraryPage />
              </LearnLayout>
            }
          />
          <Route
            path="/plans/:productId"
            element={
              <LearnLayout>
                <PlanDetailPage />
              </LearnLayout>
            }
          />
          <Route
            path="/plans/:productId/complete"
            element={
              <RequireAuth>
                <AppLayout><PlanCompletePage /></AppLayout>
              </RequireAuth>
            }
          />
          <Route
            path="/my-training"
            element={
              <RequireAuth>
                <AppLayout><MyTrainingPage /></AppLayout>
              </RequireAuth>
            }
          />
          <Route
            path="/training/week/:week"
            element={
              <RequireAuth>
                <AppLayout><WeekPage /></AppLayout>
              </RequireAuth>
            }
          />
          <Route
            path="/training/session/:id"
            element={
              <RequireAuth>
                <AppLayout><SessionPage /></AppLayout>
              </RequireAuth>
            }
          />
          <Route
            path="/training/pdf/:productId"
            element={
              <RequireAuth>
                <AppLayout><PdfViewerPage /></AppLayout>
              </RequireAuth>
            }
          />
          <Route
            path="/ask-henri"
            element={
              <LearnLayout>
                <AskHenriPage />
              </LearnLayout>
            }
          />
          <Route
            path="/video-message"
            element={
              <RequireAuth>
                <AppLayout><VideoMessagePage /></AppLayout>
              </RequireAuth>
            }
          />
          <Route
            path="/account"
            element={
              <RequireAuth>
                <AppLayout><AccountPage /></AppLayout>
              </RequireAuth>
            }
          />
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AppLayout><AdminPage /></AppLayout>
              </RequireAdmin>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
      </InstallProvider>
    </AuthProvider>
  );
}
