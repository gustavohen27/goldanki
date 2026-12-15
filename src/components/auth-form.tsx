"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { TERMS_VERSION } from "@/lib/legal-acceptance";

type AuthFormProps = {
  mode: "login" | "signup";
};

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acceptedLegal, setAcceptedLegal] = useState(false);
  const [needsAcceptanceRetry, setNeedsAcceptanceRetry] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const isSignup = mode === "signup";

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("error") === "legal_acceptance") {
      setNeedsAcceptanceRetry(true);
      setMessage("Your account is signed in, but we could not save your acceptance. Please retry below.");
    }
  }, []);

  async function saveLegalAcceptance() {
    const response = await fetch("/api/legal/acceptance", {
      method: "POST"
    });

    if (!response.ok) {
      throw new Error("We could not save your acceptance. Please try again.");
    }
  }

  async function handleAcceptanceRetry() {
    if (!acceptedLegal) {
      setMessage("Please accept the Terms and Conditions and Privacy Policy before continuing.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      await saveLegalAcceptance();
      router.replace("/account");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Please try saving your acceptance again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    if (isSignup && !acceptedLegal) {
      setMessage("Please accept the Terms and Conditions and Privacy Policy before continuing.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const supabase = createClient();
      const callbackUrl = new URL("/auth/callback", window.location.origin);
      callbackUrl.searchParams.set("next", "/account");

      if (isSignup) {
        callbackUrl.searchParams.set("legal_acceptance", TERMS_VERSION);
      }

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: callbackUrl.toString()
        }
      });
      if (error) throw error;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Google sign-in could not be started.");
      setLoading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSignup && !acceptedLegal) {
      setMessage("Please accept the Terms and Conditions and Privacy Policy before creating an account.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const supabase = createClient();

      if (isSignup) {
        const { data: existingSession } = await supabase.auth.getSession();

        if (existingSession.session) {
          await saveLegalAcceptance();
          router.push("/account");
          router.refresh();
          return;
        }

        const emailCallbackUrl = new URL("/auth/callback", window.location.origin);
        emailCallbackUrl.searchParams.set("next", "/account");
        emailCallbackUrl.searchParams.set("legal_acceptance", TERMS_VERSION);

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: name.trim() },
            emailRedirectTo: emailCallbackUrl.toString()
          }
        });

        if (error) throw error;

        if (data.session) {
          await saveLegalAcceptance();
          router.push("/account");
          router.refresh();
        } else {
          setMessage("Check your email to confirm your account before signing in.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push("/account");
        router.refresh();
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-card">
      <Link className="brand auth-brand" href="/"><span className="brand-mark">₿</span>goldanki</Link>
      <div className="eyebrow">{isSignup ? "Join the marketplace" : "Welcome back"}</div>
      <h1>{isSignup ? "Create your account." : "Sign in."}</h1>
      <p className="auth-intro">{isSignup ? "Create an account to start discovering and listing on Goldanki." : "Sign in to manage your Goldanki account and listings."}</p>

      <form className="auth-form" onSubmit={handleSubmit}>
        {isSignup && (
          <label>
            Display name
            <input autoComplete="name" required minLength={2} maxLength={60} value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" />
          </label>
        )}
        <label>
          Email
          <input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
        </label>
        <label>
          Password
          <input type="password" autoComplete={isSignup ? "new-password" : "current-password"} required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" />
        </label>
        {isSignup && (
          <label className="auth-legal-consent">
            <input
              type="checkbox"
              required
              checked={acceptedLegal}
              onChange={(event) => setAcceptedLegal(event.target.checked)}
            />
            <span>
              I agree to the <Link href="/terms" target="_blank">Terms and Conditions</Link> and <Link href="/privacy" target="_blank">Privacy Policy</Link>.
            </span>
          </label>
        )}
        {message && <p className="auth-message" role="status">{message}</p>}
        {needsAcceptanceRetry ? (
          <button className="btn auth-submit" type="button" onClick={handleAcceptanceRetry} disabled={loading}>
            {loading ? "Please wait..." : "Retry saving acceptance"}
          </button>
        ) : (
          <button className="btn auth-submit" type="submit" disabled={loading}>
            {loading ? "Please wait..." : isSignup ? "Create account" : "Sign in"}
          </button>
        )}
      </form>

      <div className="auth-divider"><span>or continue with</span></div>
      <button className="google-auth-button" type="button" onClick={handleGoogleSignIn} disabled={loading}>
        <span className="google-g" aria-hidden="true">G</span> Continue with Google
      </button>

      <p className="auth-switch">
        {isSignup ? "Already have an account? " : "New to Goldanki? "}
        <Link href={isSignup ? "/login" : "/signup"}>{isSignup ? "Sign in" : "Create an account"}</Link>
      </p>
      <Link className="auth-back" href="/">← Back to marketplace</Link>
    </div>
  );
}
