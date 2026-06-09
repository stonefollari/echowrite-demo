import type { AppState, AuthMode, PublicInfoPageName } from "../../../appTypes";
import type { FormEvent, ReactNode } from "react";
import { useMemo, useState } from "react";
import { primaryButtonClass } from "../../../classNames";
import { WordmarkInline } from "../../../components/brand";
import { Card, FeedbackLine, Stat, TextInputField } from "../../../components/ui";
import { isPortfolioDemo } from "../../../lib/demoEnv";
import { motion } from "framer-motion";
import { PublicFooter } from "./PublicFooter";
import { PublicNav } from "./PublicNav";
import { ApiDocsSection, BenefitsSection, FaqSection, PricingSection, StaticInfoPage, UseCasesSection } from "./PublicSections";
import { QuickRewriteForm } from "./QuickRewriteForm";
import { confirmEmailVerification, confirmPasswordReset, requestPasswordReset } from "../../auth/api";

export function PublicHome({ state }: { state: AppState }) {
  return (
    <main className="echo-mirror-root relative min-h-screen overflow-hidden text-[#10202c]">
      <EchoAtmosphere />
      <PublicNav state={state} />
      <motion.div
        className="relative z-10"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
      >
        <section className="mx-auto grid max-w-7xl gap-6 px-3 py-8 sm:px-6 sm:py-8 lg:grid-cols-[minmax(0,0.88fr)_minmax(32rem,1.12fr)] lg:gap-2 lg:px-8 lg:py-8">
          <div className="flex flex-col gap-6 sm:gap-8">
            <div className="homepage-fade-up max-w-4xl lg:max-w-none lg:pt-6">
              <h1 className="text-balance text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.03em] sm:text-6xl md:text-5xl lg:text-[50px] xl:text-[65px] overflow-visible">Write like <span className="your-voice-accent">yourself</span>.</h1>
              <p className="mt-5 max-w-3xl text-base leading-7 text-[#475569] sm:mt-6 sm:text-lg sm:leading-8 lg:max-w-none"><WordmarkInline /> turns stiff drafts, generic paraphrases, and AI-sounding text into writing that actually sounds like you.</p>
            </div>
            <div className="homepage-stagger grid max-w-4xl gap-10 sm:grid-cols-3 lg:max-w-none lg:grid-cols-1 xl:grid-cols-1">
              <Stat value="Sound like yourself" label="not a generic AI" />
              <Stat value="Keep what you mean" label="lose the awkward phrasing" />
              <Stat value="Get there faster" label="rewrite, compare, refine" />
            </div>
          </div>
          <div className="homepage-fade-up homepage-fade-up-delay-2">
            <QuickRewriteForm state={state} />
          </div>
        </section>
        <BenefitsSection state={state} compact />
        <UseCasesSection />
        <PricingSection state={state} compact />
        <FaqSection />
        <PublicFooter state={state} />
      </motion.div>
    </main>
  );
}

export function AuthPage({ mode, state }: { mode: AuthMode; state: AppState }) {
  const isSignup = mode === "signup";
  const goBack = () => {
    if (window.history.length > 1) {
      window.history.back();
      return;
    }
    state.navigate("/");
  };

  return (
    <main className="echo-mirror-root relative min-h-screen overflow-hidden text-[#10202c]">
      <EchoAtmosphere />
      <PublicNav state={state} minimal />
      <motion.section
        className="relative z-10 mx-auto grid min-h-[calc(100vh-74px)] max-w-6xl place-items-center items-start px-3 py-8 sm:px-6 sm:py-8 lg:px-8 pt-16 sm:pt-16 lg:pt-20"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
      >
        <form className="w-full max-w-md" onSubmit={(event) => { event.preventDefault(); void state.submitAuth(mode); }}>
          <button className="mb-3 inline-flex items-center gap-1.5 px-1 text-sm font-semibold text-[#5f7280] transition hover:text-[#173447]" type="button" onClick={goBack}>
            <ArrowLeftIcon />
            <span>Back</span>
          </button>
          <Card className="echo-glass-panel border-[#bad7e4]/70 bg-white/50 p-4 shadow-[0_24px_80px_rgba(77,126,148,0.14)] sm:p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#1e3a5f]">{isSignup ? "Sign Up" : "Welcome back"}</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em]">{isSignup ? "Start rewriting in your voice." : "Log in to EchoWrite."}</h1>
            <p className="mt-3 text-[#64748b]">{isSignup ? "Save voices, build writing modes, and keep refining rewrites that actually sound like you." : "Open your dashboard, keep training your voice, and continue testing rewrites."}</p>
            <TextInputField label="Email" className="mt-6" type="email" value={state.email} onChange={(e) => state.setEmail(e.target.value)} required />
            <TextInputField label="Password" className="mt-4" type="password" value={state.password} onChange={(e) => state.setPassword(e.target.value)} required />
            {isSignup ? <TextInputField label="Confirm password" className="mt-4" type="password" value={state.confirmPassword} onChange={(e) => state.setConfirmPassword(e.target.value)} required /> : null}
            <button className={`${primaryButtonClass} mt-6 w-full`} type="submit">{isSignup ? "Enter demo app" : "Enter demo app"}</button>
            <FeedbackLine error={state.error} />
            {!isSignup ? <button className="mt-4 text-sm font-semibold text-[#1e3a5f]" type="button" onClick={() => state.navigate("/forgot-password")}>Forgot password?</button> : null}
            <button className="mt-5 text-sm font-semibold text-[#1e3a5f]" type="button" onClick={() => state.navigate(isSignup ? "/login" : "/signup")}>{isSignup ? "Already have an account? Log in." : "Need an account? Sign up."}</button>
          </Card>
        </form>
      </motion.section>
    </main>
  );
}

function ArrowLeftIcon() {
  return (
    <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24">
      <path d="M19 12H5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
      <path d="M12 19L5 12L12 5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
    </svg>
  );
}

export function PublicInfoPage({ state, page }: { state: AppState; page: PublicInfoPageName }) {
  return (
    <main className="echo-mirror-root relative min-h-screen overflow-hidden text-[#10202c]">
      <EchoAtmosphere />
      <PublicNav state={state} />
      <motion.div
        className="relative z-10"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
      >
        {page === "benefits" ? <BenefitsSection state={state} /> : null}
        {page === "use-cases" ? <UseCasesSection /> : null}
        {page === "pricing" ? <PricingSection state={state} /> : null}
        {page === "api" ? <ApiDocsSection /> : null}
        {page === "about" ? <StaticInfoPage eyebrow="About" title="Writing tools should preserve voice, not erase it." body="EchoWrite is built around a simple goal: help people keep the convenience of AI rewriting without losing the way they naturally write." blocks={[["Built around real writing", "The product uses real user samples to learn how someone actually phrases, punctuates, and structures writing."], ["Meaning first", "Rewrites are meant to preserve the point and intent while changing the wording into something more natural and voice-matched."], ["Mode-aware", "A single person does not write the same way in every context, so EchoWrite is built around writing modes instead of a single flat style."]]} /> : null}
        {page === "privacy" ? <StaticInfoPage eyebrow="Privacy" title="EchoWrite processes user writing to deliver voice-matched rewrites." body="EchoWrite stores account information, saved voices, writing samples, rewrite history, and usage records so the product can function. Source text and style samples may be processed by configured model providers to generate rewrites." blocks={[["What we store", "Account email, password hash, saved voices, writing modes, writing samples, rewrite runs, API keys, billing metadata, and usage summaries."], ["How providers are used", "Submitted text may be sent to configured model providers strictly to generate rewrite outputs and related diagnostics."], ["Billing and usage", "Subscription state, Stripe customer references, and monthly usage counters are stored to manage access and limits."], ["Deletion and support", "Users can contact support to request account deletion, which should remove account-linked rewrite history, voices, samples, and API keys unless retention is required for fraud, billing, or legal reasons."]]} /> : null}
        {page === "terms" ? <StaticInfoPage eyebrow="Terms" title="EchoWrite is a rewrite product, not a publication guarantee." body="EchoWrite helps transform text into writing that better matches the user’s voice. Users remain responsible for the content they submit, edit, publish, and send." blocks={[["Use of service", "Do not use EchoWrite for unlawful content, abuse, fraud, or attempts to evade platform rules through deceptive or harmful content generation."], ["Billing", "Paid subscriptions renew automatically unless canceled through the billing portal before the renewal date. Access and API entitlements are tied to plan status and may change if payment fails or a subscription ends."], ["Output responsibility", "EchoWrite does not guarantee factual correctness, detector outcomes, legal compliance, or suitability for publication. Users must review outputs before using them."], ["Limits and suspension", "Anonymous and authenticated usage may be rate limited or suspended to control abuse, quota overages, or platform instability."]]} /> : null}
        <PublicFooter state={state} />
      </motion.div>
    </main>
  );
}

export function ForgotPasswordPage({ state }: { state: AppState }) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    if (isPortfolioDemo) {
      setMessage("Mock password reset link sent.");
      return;
    }
    try {
      const { response, body } = await requestPasswordReset({ email });
      if (!response.ok || !body.ok) {
        throw new Error(body.error ?? "Could not send password reset email");
      }
      setMessage(body.resetPreviewUrl
        ? `Password reset link generated for development: ${body.resetPreviewUrl}`
        : "If an account exists for that email, a reset link has been sent.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not send password reset email");
    }
  }

  return (
    <ResetShell state={state} eyebrow="Recovery" title="Reset your password.">
      <form className="w-full max-w-md" onSubmit={(event) => void submit(event)}>
        <Card className="echo-glass-panel border-[#bad7e4]/70 bg-white/50 p-4 shadow-[0_24px_80px_rgba(77,126,148,0.14)] sm:p-6">
          <TextInputField label="Email" className="mt-2" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          <button className={`${primaryButtonClass} mt-6 w-full`} type="submit">Send reset link</button>
          {message ? <p className="mt-4 break-words text-sm leading-6 text-[#166534]">{message}</p> : null}
          <FeedbackLine error={error} />
        </Card>
      </form>
    </ResetShell>
  );
}

export function ResetPasswordPage({ state }: { state: AppState }) {
  const token = useMemo(() => new URLSearchParams(window.location.search).get("token") ?? "", []);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (isPortfolioDemo) {
      setMessage("Mock password updated. You can log in now.");
      return;
    }
    try {
      const { response, body } = await confirmPasswordReset({ token, password });
      if (!response.ok || !body.ok) {
        throw new Error(body.error ?? "Could not reset password");
      }
      setMessage("Password updated. You can log in now.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not reset password");
    }
  }

  return (
    <ResetShell state={state} eyebrow="Recovery" title="Choose a new password.">
      <form className="w-full max-w-md" onSubmit={(event) => void submit(event)}>
        <Card className="echo-glass-panel border-[#bad7e4]/70 bg-white/50 p-4 shadow-[0_24px_80px_rgba(77,126,148,0.14)] sm:p-6">
          <TextInputField label="New password" className="mt-2" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          <TextInputField label="Confirm password" className="mt-4" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
          <button className={`${primaryButtonClass} mt-6 w-full`} type="submit" disabled={!token}>Reset password</button>
          {message ? <p className="mt-4 text-sm leading-6 text-[#166534]">{message}</p> : null}
          <FeedbackLine error={error ?? (!token ? "Missing reset token." : null)} />
        </Card>
      </form>
    </ResetShell>
  );
}

export function VerifyEmailPage({ state }: { state: AppState }) {
  const token = useMemo(() => new URLSearchParams(window.location.search).get("token") ?? "", []);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setIsLoading(true);
    if (isPortfolioDemo) {
      await wait(450);
      setMessage("Mock email verified. You can return to the app now.");
      setIsLoading(false);
      return;
    }
    try {
      const { response, body } = await confirmEmailVerification({ token });
      if (!response.ok || !body.ok) {
        throw new Error(body.error ?? "Could not verify email");
      }
      setMessage("Email verified. You can return to the app now.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not verify email");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <ResetShell state={state} eyebrow="Verification" title="Verify your email.">
      <form className="w-full max-w-md" onSubmit={(event) => void submit(event)}>
        <Card className="echo-glass-panel border-[#bad7e4]/70 bg-white/50 p-4 shadow-[0_24px_80px_rgba(77,126,148,0.14)] sm:p-6">
          <p className="text-sm leading-6 text-[#64748b]">Confirm this email so account recovery and billing communication are tied to a verified inbox.</p>
          <button className={`${primaryButtonClass} mt-6 w-full`} type="submit" disabled={!token || isLoading}>{isLoading ? "Verifying..." : "Verify email"}</button>
          {message ? <p className="mt-4 text-sm leading-6 text-[#166534]">{message}</p> : null}
          <FeedbackLine error={error ?? (!token ? "Missing verification token." : null)} />
        </Card>
      </form>
    </ResetShell>
  );
}

function ResetShell({ state, eyebrow, title, children }: { state: AppState; eyebrow: string; title: string; children: ReactNode }) {
  return (
    <main className="echo-mirror-root relative min-h-screen overflow-hidden text-[#10202c]">
      <EchoAtmosphere />
      <PublicNav state={state} minimal />
      <motion.section
        className="relative z-10 mx-auto grid min-h-[calc(100vh-74px)] max-w-6xl place-items-center items-start px-3 py-8 sm:px-6 sm:py-8 lg:px-8 pt-16 sm:pt-16 lg:pt-20"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="w-full max-w-md">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#1e3a5f]">{eyebrow}</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em]">{title}</h1>
          <div className="mt-6">{children}</div>
        </div>
      </motion.section>
    </main>
  );
}

function EchoAtmosphere() {
  return null;
}

function wait(durationMs: number) {
  return new Promise((resolve) => window.setTimeout(resolve, durationMs));
}
