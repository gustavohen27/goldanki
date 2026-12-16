"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { PRIVACY_VERSION, TERMS_VERSION } from "@/lib/legal-acceptance";

export default function LegalAcceptancePage() {
  const router = useRouter();
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleDecline() {
    setLoading(true);
    setMessage("");

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      window.location.replace("/");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "We could not sign you out. Please try again.");
      setLoading(false);
    }
  }

  async function handleContinue() {
    if (!accepted) {
      setMessage("Please accept the Terms and Conditions and Privacy Policy to continue.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/legal/acceptance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accepted: true, termsVersion: TERMS_VERSION, privacyVersion: PRIVACY_VERSION }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.error ?? "We could not save your acceptance. Please try again.");
      }

      const params = new URLSearchParams(window.location.search);
      const requestedNext = params.get("next") ?? "/account";
      let safeNext = "/account";
      try {
        const candidate = new URL(requestedNext, window.location.origin);
        if (
          requestedNext.startsWith("/")
          && !requestedNext.startsWith("//")
          && candidate.origin === window.location.origin
        ) {
          safeNext = candidate.pathname + candidate.search + candidate.hash;
        }
      } catch {
        // Keep the safe /account fallback for malformed redirect targets.
      }
      router.replace(safeNext);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link className="brand auth-brand" href="/">
          <span className="brand-mark">₿</span>goldanki
        </Link>
        <div className="eyebrow">One more step</div>
        <h1>Before you continue.</h1>
        <p className="auth-intro">
          Your account is ready, but you need to accept Goldanki&apos;s Terms and Conditions
          and Privacy Policy before using the marketplace.
        </p>
        <label className="auth-legal-consent">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(event) => setAccepted(event.target.checked)}
          />
          <span>
            I agree to the <Link href="/terms" target="_blank">Terms and Conditions</Link> and{" "}
            <Link href="/privacy" target="_blank">Privacy Policy</Link>.
          </span>
        </label>
        {message && <p className="auth-message" role="status">{message}</p>}
        <button className="btn auth-submit" type="button" onClick={handleContinue} disabled={loading}>
          {loading ? "Please wait..." : "Accept and continue"}
        </button>
        <button className="auth-decline-button" type="button" onClick={handleDecline} disabled={loading}>
          Not ready to accept? Sign out and return to marketplace
        </button>
      </section>
    </main>
  );
}
