import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/lib/auth';
import { AppLayout } from '@/components/AppLayout';
import { RequireAuth, RequireAdmin } from '@/components/guards';
import { ScrollManager } from '@/components/ScrollManager';
import { InstallProvider } from '@/lib/installApp';
import { LandingPage } from '@/pages/Landing';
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

export default function App() {
  return (
    <AuthProvider>
      <InstallProvider>
      <BrowserRouter>
        <ScrollManager />
        <Routes>
          <Route path="/" element={<LandingPage />} />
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
              <RequireAuth>
                <AppLayout><LearnPage /></AppLayout>
              </RequireAuth>
            }
          />
          <Route
            path="/learn/:contentId"
            element={
              <RequireAuth>
                <AppLayout><LearnDetailPage /></AppLayout>
              </RequireAuth>
            }
          />
          <Route
            path="/plans"
            element={
              <RequireAuth>
                <AppLayout><PlanLibraryPage /></AppLayout>
              </RequireAuth>
            }
          />
          <Route
            path="/plans/:productId"
            element={
              <RequireAuth>
                <AppLayout><PlanDetailPage /></AppLayout>
              </RequireAuth>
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
              <RequireAuth>
                <AppLayout><AskHenriPage /></AppLayout>
              </RequireAuth>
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
