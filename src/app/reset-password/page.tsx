"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [validSession, setValidSession] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      setValidSession(!error && Boolean(data.session));
      setChecking(false);
    });

    return () => { active = false; };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password.length < 8) {
      setMessage("Your password must contain at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setMessage("The passwords do not match.");
      return;
    }

    setLoading(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;

      await supabase.auth.signOut();
      setValidSession(false);
      setCompleted(true);
      setMessage("Your password has been updated. You can now sign in with your new password.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "We could not update your password. Please request a new reset link.");
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return <main className="auth-page"><section className="auth-card"><p className="auth-intro">Checking your recovery link...</p></section></main>;
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link className="brand auth-brand" href="/"><span className="brand-mark">₿</span>goldanki</Link>
        <div className="eyebrow">Account recovery</div>
        <h1>Choose a new password.</h1>
        {completed ? (
          <>
            <p className="auth-intro">Your password has been changed successfully.</p>
            {message && <p className="auth-message" role="status">{message}</p>}
            <Link className="btn reset-success-signin" href="/login">Sign in</Link>
          </>
        ) : !validSession ? (
          <>
            <p className="auth-intro">This recovery link is invalid, expired, or has already been used. Request a new one to continue.</p>
            {message && <p className="auth-message" role="status">{message}</p>}
            <Link className="btn auth-submit" href="/forgot-password">Request another link</Link>
          </>
        ) : (
          <>
            <p className="auth-intro">Choose a new password with at least 8 characters.</p>
            <form className="auth-form" onSubmit={handleSubmit}>
              <label>
                New password
                <input type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" />
              </label>
              <label>
                Confirm new password
                <input type="password" autoComplete="new-password" required minLength={8} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Enter your new password again" />
              </label>
              {message && <p className="auth-message" role="status">{message}</p>}
              <button className="btn auth-submit" type="submit" disabled={loading}>{loading ? "Updating..." : "Update password"}</button>
            </form>
          </>
        )}
        <p className="auth-switch"><Link href="/login">Back to sign in</Link></p>
      </section>
    </main>
  );
}
