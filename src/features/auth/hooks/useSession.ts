import { useEffect, useState } from "react";
import type { AuthMode, User } from "../../../appTypes";
import type { PlanCapabilities } from "../../../types";
import { isPortfolioDemo } from "../../../lib/demoEnv";
import { getCurrentUser, logoutRequest, submitAuthRequest } from "../api";

export function useSession(input: {
  navigate: (path: string) => void;
  setError: (value: string | null) => void;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [planCapabilities, setPlanCapabilities] = useState<PlanCapabilities>({
    plan: "free",
    maxVoices: 1,
    maxModesPerVoice: 5,
    maxSamplesTotal: 40,
    maxSourceChars: 6000,
    maxSampleChars: 5000,
    apiAccess: false,
    monthlyRewriteRequests: 120,
    monthlyApiRequests: 0,
    monthlySourceChars: 240000
  });
  const [isAuthLoaded, setIsAuthLoaded] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    if (isPortfolioDemo) {
      setIsAuthLoaded(true);
      return;
    }

    async function loadCurrentUser() {
      try {
        const { response, body } = await getCurrentUser();
        if (!response.ok) return;
        setUser(body.user ?? null);
        setPlanCapabilities(body.planCapabilities);
      } finally {
        setIsAuthLoaded(true);
      }
    }

    void loadCurrentUser();
  }, []);

  async function submitAuth(mode: AuthMode) {
    input.setError(null);
    if (isPortfolioDemo) {
      setUser({ id: "mock-user", email: email.trim() || "founder@example.com", emailVerifiedAt: new Date().toISOString() });
      setPassword("");
      setConfirmPassword("");
      input.navigate("/dashboard");
      return;
    }
    if (mode === "signup" && password !== confirmPassword) {
      input.setError("Passwords do not match");
      return;
    }
    try {
      const { response, body } = await submitAuthRequest(mode, { email, password });
      if (!response.ok || !body.user) throw new Error(body.error ?? "Authentication failed");
      setUser(body.user);
      if (body.planCapabilities) setPlanCapabilities(body.planCapabilities);
      setPassword("");
      setConfirmPassword("");
      input.navigate("/dashboard");
    } catch (caught) {
      input.setError(caught instanceof Error ? caught.message : "Authentication failed");
    }
  }

  async function logout() {
    if (isPortfolioDemo) {
      setUser(null);
      input.navigate("/");
      return;
    }
    await logoutRequest();
    setUser(null);
    input.navigate("/");
  }

  function setUserEmailVerified() {
    setUser((current) => current ? { ...current, emailVerifiedAt: new Date().toISOString() } : current);
  }

  return {
    user,
    setUser,
    setUserEmailVerified,
    planCapabilities,
    isAuthLoaded,
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    submitAuth,
    logout
  };
}
