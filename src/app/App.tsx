import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { AppBootScreen } from "../components/brand";
import { useAppState } from "../hooks/useAppState";
import { AccountPage } from "../routes/app/AccountPage";
import { DashboardPage } from "../routes/app/DashboardPage";
import { DeveloperPage } from "../routes/app/DeveloperPage";
import { SettingsPage } from "../routes/app/SettingsPage";
import { VoicePage } from "../routes/app/VoicePage";
import { BackgroundLabPage } from "../routes/design/BackgroundLabPage";
import { EchoMirrorPrototype } from "../routes/design/EchoMirrorPrototype";
import { MockRoutesPage } from "../routes/design/MockRoutesPage";
import { HomePage } from "../routes/public/HomePage";
import { LoginPage } from "../routes/public/LoginPage";
import { PublicInfoPage } from "../routes/public/PublicInfoPage";
import { SignupPage } from "../routes/public/SignupPage";
import { AppLayout } from "./layouts/AppLayout";
import { PublicLayout } from "./layouts/PublicLayout";
import { ForgotPasswordPage, ResetPasswordPage, VerifyEmailPage } from "../features/public/components/PublicPages";

export function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const { state, user, isAuthLoaded } = useAppState({
    path: location.pathname,
    hash: location.hash,
    search: location.search,
    navigateTo: (nextPath) => navigate(nextPath)
  });

  if (!isAuthLoaded) return <AppBootScreen />;

  return (
    <Routes>
      <Route path="/design/echo-mirror" element={<EchoMirrorPrototype />} />
      <Route path="/design/mock-routes" element={<MockRoutesPage />} />
      <Route path="/ui/background" element={<BackgroundLabPage />} />
      <Route path="/ui/background/:slug" element={<BackgroundLabPage />} />

      <Route element={<PublicLayout user={user} />}>
        <Route path="/" element={<HomePage state={state} />} />
        <Route path="/login" element={<LoginPage state={state} />} />
        <Route path="/signup" element={<SignupPage state={state} />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage state={state} />} />
        <Route path="/reset-password" element={<ResetPasswordPage state={state} />} />
        <Route path="/verify-email" element={<VerifyEmailPage state={state} />} />
        <Route path="/benefits" element={<PublicInfoPage state={state} page="benefits" />} />
        <Route path="/use-cases" element={<PublicInfoPage state={state} page="use-cases" />} />
        <Route path="/pricing" element={<PublicInfoPage state={state} page="pricing" />} />
        <Route path="/api" element={<PublicInfoPage state={state} page="api" />} />
        <Route path="/about" element={<PublicInfoPage state={state} page="about" />} />
        <Route path="/privacy" element={<PublicInfoPage state={state} page="privacy" />} />
        <Route path="/terms" element={<PublicInfoPage state={state} page="terms" />} />
      </Route>

      <Route element={<AppLayout user={user} state={state} isAuthLoaded={isAuthLoaded} />}>
        <Route path="/dashboard" element={<DashboardPage state={state} />} />
        <Route path="/voice" element={<VoicePage state={state} />} />
        <Route path="/dev" element={<DeveloperPage state={state} />} />
        <Route path="/account" element={user ? <AccountPage user={user} /> : null} />
        <Route path="/settings" element={<SettingsPage state={state} />} />
      </Route>

      <Route path="*" element={<Navigate to={user ? "/dashboard" : "/"} replace />} />
    </Routes>
  );
}
