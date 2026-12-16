"use client";

import BrandLogo from "@/app/components/brand-logo";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const supabase = createClient();
      const redirectTo = new URL("/auth/callback", window.location.origin);
      redirectTo.searchParams.set("next", "/reset-password");

      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: redirectTo.toString()
      });

      if (error) throw error;

      setSent(true);
      setMessage("If an account exists for this email, a password reset link will be sent. Please check your inbox.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "We could not send the reset email. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand-row"><BrandLogo className="auth-brand" /><div className="eyebrow">Account recovery</div></div>
        <h1>Forgot your password?</h1>
        <p className="auth-intro">Enter the email address associated with your account. We will send you a link to choose a new password.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Email
            <input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
          </label>
          {message && <p className="auth-message" role="status">{message}</p>}
          <button className="btn auth-submit" type="submit" disabled={loading || sent}>
            {loading ? "Please wait..." : sent ? "Email requested" : "Send reset link"}
          </button>
        </form>
        <p className="auth-switch"><Link href="/login">Back to sign in</Link></p>
        <Link className="auth-back" href="/">← Back to marketplace</Link>
      </section>
    </main>
  );
}
