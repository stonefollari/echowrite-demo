import { useEffect, useMemo, useState } from "react";
import type { User } from "../../../appTypes";
import type { BillingSummary } from "../../../types";
import { Button, Card, FeedbackLine, Panel, Surface } from "../../../components/ui";
import { isPortfolioDemo } from "../../../lib/demoEnv";
import { createBillingPortalSession, createCheckoutSession, getBillingSummary } from "../api";
import { deleteAccountRequest, resendEmailVerification } from "../../auth/api";

export function AccountPage({ user }: { user: User }) {
  const [summary, setSummary] = useState<BillingSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBillingActionLoading, setIsBillingActionLoading] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [isDeleteLoading, setIsDeleteLoading] = useState(false);
  const [isVerificationLoading, setIsVerificationLoading] = useState(false);

  useEffect(() => {
    if (isPortfolioDemo) {
      setSummary(getMockBillingSummary());
      setIsLoading(false);
      return;
    }

    async function load() {
      setIsLoading(true);
      try {
        const { response, body } = await getBillingSummary();
        if (!response.ok || !body.summary) {
          throw new Error(body.error ?? "Could not load account summary");
        }
        setSummary(body.summary);
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Could not load account summary");
      } finally {
        setIsLoading(false);
      }
    }

    void load();
  }, []);

  const billingState = useMemo(() => getBillingState(summary), [summary]);
  const deletionBlocked = useMemo(() => {
    if (!summary) return false;
    const futurePeriod = Boolean(summary.billingPeriodEndsAt && new Date(summary.billingPeriodEndsAt).getTime() > Date.now());
    return summary.plan === "pro" && (
      summary.subscriptionStatus === "active"
      || summary.subscriptionStatus === "trialing"
      || summary.subscriptionStatus === "past_due"
      || summary.subscriptionStatus === "unpaid"
      || summary.subscriptionStatus === "incomplete"
      || (summary.subscriptionStatus === "canceled" && futurePeriod)
    );
  }, [summary]);

  async function openCheckout() {
    setError(null);
    setMessage(null);
    if (isPortfolioDemo) {
      setMessage("Mock checkout opened. The portfolio demo does not connect to Stripe.");
      return;
    }
    setIsBillingActionLoading(true);
    try {
      const { response, body } = await createCheckoutSession();
      if (!response.ok || !body.url) {
        throw new Error(body.error ?? "Could not start checkout");
      }
      window.location.href = body.url;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not start checkout");
      setIsBillingActionLoading(false);
    }
  }

  async function openBillingPortal() {
    setError(null);
    setMessage(null);
    if (isPortfolioDemo) {
      setMessage("Mock billing portal opened. The portfolio demo does not connect to Stripe.");
      return;
    }
    setIsBillingActionLoading(true);
    try {
      const { response, body } = await createBillingPortalSession();
      if (!response.ok || !body.url) {
        throw new Error(body.error ?? "Could not open billing portal");
      }
      window.location.href = body.url;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not open billing portal");
      setIsBillingActionLoading(false);
    }
  }

  async function resendVerification() {
    setError(null);
    setMessage(null);
    setIsVerificationLoading(true);
    if (isPortfolioDemo) {
      await wait(450);
      setMessage("Mock verification email sent.");
      setIsVerificationLoading(false);
      return;
    }
    try {
      const { response, body } = await resendEmailVerification();
      if (!response.ok || !body.ok) {
        throw new Error(body.error ?? "Could not send verification email");
      }
      setMessage(body.alreadyVerified
        ? "Your email is already verified."
        : body.verificationPreviewUrl
          ? `Verification link generated for development: ${body.verificationPreviewUrl}`
          : "Verification email sent.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not send verification email");
    } finally {
      setIsVerificationLoading(false);
    }
  }

  async function deleteAccount() {
    setError(null);
    setMessage(null);
    setIsDeleteLoading(true);
    if (isPortfolioDemo) {
      await wait(450);
      setMessage("Mock account deletion requested.");
      setIsDeleteLoading(false);
      return;
    }
    try {
      const { response, body } = await deleteAccountRequest({ password: deletePassword });
      if (!response.ok || !body.ok) {
        throw new Error(body.error ?? "Could not delete account");
      }
      window.location.href = "/";
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not delete account");
    } finally {
      setIsDeleteLoading(false);
    }
  }

  return (
    <section className="grid gap-4">
      <Panel title="Account" eyebrow="profile">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]">
          <div>
            <p className="text-[#64748b]">Signed in as {user.email}.</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <AccountMetric label="Plan" value={summary?.plan?.toUpperCase() ?? "…"} />
              <AccountMetric label="Status" value={billingState.statusLabel} />
              <AccountMetric label={billingState.dateLabel} value={isLoading ? "…" : billingState.dateValue} />
            </div>
          </div>
          <Surface className="p-4">
            <p className="text-sm font-semibold text-[#0f172a]">Profile details</p>
            <div className="mt-3 grid gap-2 text-sm text-[#64748b]">
              <div className="flex items-center justify-between gap-3">
                <span>Account ID</span>
                <span className="font-semibold text-[#0f172a]">{user.id}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span>Email status</span>
                <span className={`font-semibold ${user.emailVerifiedAt ? "text-[#166534]" : "text-[#9a3412]"}`}>
                  {user.emailVerifiedAt ? "Verified" : "Unverified"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span>Support</span>
                <a className="font-semibold text-[#0f172a]" href="mailto:support@echowrite.app">support@echowrite.app</a>
              </div>
            </div>
          </Surface>
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-lg font-semibold tracking-[-0.02em]">Billing</p>
              <p className="mt-2 text-sm leading-6 text-[#64748b]">Manage your subscription, renewal status, and billing history through Stripe.</p>
            </div>
            <span className={`echo-chip px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.12em] ${billingState.chipClassName}`}>{summary?.plan ?? "free"}</span>
          </div>
          <p className="mt-3 text-sm font-medium text-[#334155]">{billingState.summary}</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <AccountMetric label="Monthly rewrites" value={summary ? `${summary.usage.rewriteRequests}/${summary.capabilities.monthlyRewriteRequests}` : "…"} />
            <AccountMetric label="API requests" value={summary ? `${summary.usage.apiRequests}/${summary.capabilities.monthlyApiRequests}` : "…"} />
            <AccountMetric label="Source chars" value={summary ? `${summary.usage.sourceChars.toLocaleString()}/${summary.capabilities.monthlySourceChars.toLocaleString()}` : "…"} />
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {billingState.showUpgrade ? <Button kind="primaryNoMargin" type="button" disabled={isBillingActionLoading} onClick={() => void openCheckout()}>{billingState.upgradeLabel}</Button> : null}
            {billingState.showManageBilling ? (
              <Button type="button" disabled={isBillingActionLoading || !summary?.stripeCustomerId} onClick={() => void openBillingPortal()}>
                Manage billing
              </Button>
            ) : null}
          </div>
          {message ? <p className="mt-4 text-sm leading-6 text-[#166534]">{message}</p> : null}
          <FeedbackLine error={error} />
        </Card>

        <Card>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-lg font-semibold tracking-[-0.02em]">Security</p>
              <p className="mt-2 text-sm leading-6 text-[#64748b]">Use the password reset flow if you lose account access. Verify your email so account recovery and billing communication are tied to a confirmed inbox.</p>
            </div>
            <span className="echo-chip px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.12em]">{user.emailVerifiedAt ? "verified" : "action needed"}</span>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <Surface className="p-4">
              <p className="text-sm font-semibold text-[#0f172a]">Email verification</p>
              <p className="mt-1 text-sm text-[#64748b]">{user.emailVerifiedAt ? "This account email is verified." : "Send a verification link to confirm this email."}</p>
              {!user.emailVerifiedAt ? <Button className="mt-3" type="button" disabled={isVerificationLoading} onClick={() => void resendVerification()}>{isVerificationLoading ? "Sending..." : "Resend verification"}</Button> : null}
            </Surface>
            <Surface className="p-4">
              <p className="text-sm font-semibold text-[#0f172a]">Password reset</p>
              <p className="mt-1 text-sm text-[#64748b]">Available from the login screen.</p>
            </Surface>
            <Surface className="p-4">
              <p className="text-sm font-semibold text-[#0f172a]">Subscription state</p>
              <p className="mt-1 text-sm text-[#64748b]">Access remains tied to your account email and Stripe customer state.</p>
            </Surface>
          </div>
        </Card>
      </div>

      <Panel title="Danger zone" eyebrow="account">
        <div className="flex flex-col gap-4 rounded-[1rem] border border-[#fecaca]/80 bg-[#fff7f7]/58 p-4 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[#991b1b]">Delete account</p>
            <p className="mt-1 text-sm leading-6 text-[#64748b]">Deletes your saved voices, samples, API keys, monthly usage, and user-linked rewrite history. Active paid subscriptions must be canceled and ended first.</p>
            {deletionBlocked ? <p className="mt-2 text-sm font-medium text-[#9a3412]">Deletion is blocked until your paid billing period has ended.</p> : null}
          </div>
          <div className="flex w-full max-w-sm flex-col gap-3 sm:items-end">
            <input
              className="w-full rounded-[0.8rem] border border-[#fecaca] bg-white px-3 py-2 text-sm text-[#0f172a] outline-none focus:border-[#dc2626]"
              type="password"
              placeholder="Confirm password"
              value={deletePassword}
              onChange={(event) => setDeletePassword(event.target.value)}
            />
            <Button type="button" disabled={deletionBlocked || isDeleteLoading || deletePassword.trim().length < 8} onClick={() => void deleteAccount()}>
              {isDeleteLoading ? "Deleting..." : "Delete account"}
            </Button>
          </div>
        </div>
      </Panel>
    </section>
  );
}

function getMockBillingSummary(): BillingSummary {
  return {
    plan: "pro",
    subscriptionStatus: "active",
    stripeCustomerId: "cus_mock_portfolio",
    stripeSubscriptionId: "sub_mock_portfolio",
    billingPeriodEndsAt: "2026-05-27T00:00:00.000Z",
    cancelAtPeriodEnd: false,
    usage: {
      periodStart: "2026-04-01T00:00:00.000Z",
      rewriteRequests: 1284,
      apiRequests: 427,
      sourceChars: 2930140
    },
    capabilities: {
      plan: "pro",
      maxVoices: 12,
      maxModesPerVoice: 12,
      maxSamplesTotal: 300,
      maxSourceChars: 24000,
      maxSampleChars: 12000,
      apiAccess: true,
      monthlyRewriteRequests: 2500,
      monthlyApiRequests: 10000,
      monthlySourceChars: 6000000
    }
  };
}

function wait(durationMs: number) {
  return new Promise((resolve) => window.setTimeout(resolve, durationMs));
}

function getBillingState(summary: BillingSummary | null) {
  if (!summary) {
    return {
      statusLabel: "…",
      dateLabel: "Renewal",
      dateValue: "…",
      summary: "Loading billing state.",
      showUpgrade: false,
      upgradeLabel: "Upgrade to Pro",
      showManageBilling: false,
      chipClassName: ""
    };
  }

  const formattedDate = summary.billingPeriodEndsAt
    ? new Date(summary.billingPeriodEndsAt).toLocaleDateString()
    : "None";

  if (summary.plan === "free") {
    return {
      statusLabel: "Free",
      dateLabel: "Plan end",
      dateValue: "None",
      summary: "Free plan limits are active. Upgrade to Pro for API access and higher monthly caps.",
      showUpgrade: true,
      upgradeLabel: "Upgrade to Pro",
      showManageBilling: Boolean(summary.stripeCustomerId),
      chipClassName: ""
    };
  }

  if (summary.subscriptionStatus === "trialing" || summary.subscriptionStatus === "active") {
    return {
      statusLabel: summary.subscriptionStatus === "trialing" ? "Trialing" : "Active",
      dateLabel: summary.cancelAtPeriodEnd ? "Ends" : "Renews",
      dateValue: formattedDate,
      summary: summary.cancelAtPeriodEnd
        ? "Your Pro access stays active until the end of the current billing period."
        : "Your Pro subscription is active and renews automatically.",
      showUpgrade: false,
      upgradeLabel: "Upgrade to Pro",
      showManageBilling: Boolean(summary.stripeCustomerId),
      chipClassName: ""
    };
  }

  if (summary.subscriptionStatus === "past_due" || summary.subscriptionStatus === "unpaid" || summary.subscriptionStatus === "incomplete") {
    return {
      statusLabel: summary.subscriptionStatus.replace("_", " "),
      dateLabel: "Current period ends",
      dateValue: formattedDate,
      summary: "Billing needs attention. Update payment details in Stripe to keep Pro access stable.",
      showUpgrade: false,
      upgradeLabel: "Resume Pro",
      showManageBilling: Boolean(summary.stripeCustomerId),
      chipClassName: "bg-[#fff1f2] text-[#9f1239]"
    };
  }

  if (summary.subscriptionStatus === "canceled") {
    const stillActive = Boolean(summary.billingPeriodEndsAt && new Date(summary.billingPeriodEndsAt).getTime() > Date.now());
    return {
      statusLabel: stillActive ? "Canceling" : "Canceled",
      dateLabel: stillActive ? "Ends" : "Ended",
      dateValue: formattedDate,
      summary: stillActive
        ? "Your subscription will not renew. Pro access remains available until the current period ends."
        : "Your Pro subscription has ended. Upgrade again to restore paid limits and API access.",
      showUpgrade: !stillActive,
      upgradeLabel: "Resume Pro",
      showManageBilling: Boolean(summary.stripeCustomerId),
      chipClassName: stillActive ? "bg-[#fff7ed] text-[#9a3412]" : "bg-[#f8fafc] text-[#475569]"
    };
  }

  return {
    statusLabel: summary.subscriptionStatus.replace("_", " "),
    dateLabel: "Renewal",
    dateValue: formattedDate,
    summary: "Manage billing through Stripe.",
    showUpgrade: false,
    upgradeLabel: "Upgrade to Pro",
    showManageBilling: Boolean(summary.stripeCustomerId),
    chipClassName: ""
  };
}

function AccountMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="echo-soft-panel p-3">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#64748b]">{label}</p>
      <p className="mt-2 text-xl font-semibold text-[#0f172a]">{value}</p>
    </div>
  );
}
