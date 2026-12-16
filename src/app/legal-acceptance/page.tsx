"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LegalAcceptancePage() {
  const router = useRouter();
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleContinue() {
    if (!accepted) {
      setMessage("Please accept the Terms and Conditions and Privacy Policy to continue.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/legal/acceptance", { method: "POST" });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.error ?? "We could not save your acceptance. Please try again.");
      }

      const params = new URLSearchParams(window.location.search);
      const requestedNext = params.get("next") ?? "/account";
      const safeNext = requestedNext.startsWith("/") && !requestedNext.startsWith("//")
        ? requestedNext
        : "/account";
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
          Your Google account is ready, but you need to accept Goldanki&apos;s Terms and Conditions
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
        <p className="auth-switch">
          Not ready to accept? <Link href="/">Return to marketplace</Link>
        </p>
      </section>
    </main>
  );
}
