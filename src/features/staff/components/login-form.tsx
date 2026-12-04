"use client";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  KeyRound,
  LoaderCircle,
  LogIn,
  Mail,
} from "lucide-react";
import { useCallback, useId, useState } from "react";

import { PasswordInput } from "@/components/ui/password-input";
import { dashboard } from "@/messages/es-MX/dashboard";

import { authClient } from "../auth-client";

import type { ChangeEvent, FormEvent } from "react";

const copy = dashboard.login;

export function LoginForm() {
  const emailId = useId();
  const passwordId = useId();
  const codeId = useId();
  const errorId = useId();

  const [step, setStep] = useState<"password" | "totp" | "backup">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  const handleEmailChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value);
    setError(undefined);
  }, []);

  const handlePasswordChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setPassword(event.target.value);
    setError(undefined);
  }, []);

  const handleCodeChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setCode(event.target.value);
    setError(undefined);
  }, []);

  const handleToggleCodeMethod = useCallback(() => {
    setCode("");
    setError(undefined);
    setStep((current) => (current === "totp" ? "backup" : "totp"));
  }, []);

  const handleBackToLogin = useCallback(() => {
    setCode("");
    setError(undefined);
    setStep("password");
  }, []);

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (pending) return;

      setPending(true);
      setError(undefined);
      try {
        if (step === "password") {
          const { data, error: signInError } = await authClient.signIn.email({
            email: email.trim(),
            password,
            rememberMe: true,
          });
          if (signInError) {
            setError(copy.invalid);
            return;
          }
          if (data && "twoFactorRedirect" in data && data.twoFactorRedirect) {
            setPassword("");
            setCode("");
            setStep("totp");
            return;
          }
        } else {
          const trimmed = code.trim();
          const { error: verificationError } =
            step === "totp"
              ? await authClient.twoFactor.verifyTotp({ code: trimmed })
              : await authClient.twoFactor.verifyBackupCode({ code: trimmed });
          if (verificationError) {
            setError(copy.invalid);
            return;
          }
        }
        window.location.replace("/dashboard");
      } catch {
        setError(copy.unavailable);
      } finally {
        setPending(false);
      }
    },
    [code, email, password, pending, step],
  );

  return (
    <form className="grid gap-4" onSubmit={handleSubmit}>
      {step === "password" ? (
        <>
          <div className="grid gap-1.5">
            <label className="text-sm font-medium" htmlFor={emailId}>
              {copy.email}
            </label>
            <div className="auth-input-wrap">
              <span aria-hidden="true" className="auth-input-icon">
                <Mail size={17} strokeWidth={1.8} />
              </span>
              <input
                aria-describedby={error ? errorId : undefined}
                aria-invalid={error ? true : undefined}
                autoComplete="username"
                className="auth-input"
                data-has-icon="true"
                disabled={pending}
                id={emailId}
                name="email"
                onChange={handleEmailChange}
                placeholder={copy.emailPlaceholder}
                required
                type="email"
                value={email}
              />
            </div>
          </div>

          <div className="grid gap-1.5">
            <label className="text-sm font-medium" htmlFor={passwordId}>
              {copy.password}
            </label>
            <PasswordInput
              ariaDescribedBy={error ? errorId : undefined}
              ariaInvalid={Boolean(error)}
              autoComplete="current-password"
              disabled={pending}
              hideLabel={copy.hidePassword}
              id={passwordId}
              name="password"
              onChange={handlePasswordChange}
              placeholder={copy.passwordPlaceholder}
              required
              showLabel={copy.showPassword}
              value={password}
              withIcon
            />
          </div>
        </>
      ) : (
        <>
          <div className="flex items-start gap-3 rounded-2xl border border-line bg-background p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent/15 text-accent">
              <KeyRound aria-hidden="true" size={18} strokeWidth={1.9} />
            </span>
            <div className="grid gap-1">
              <h2 className="text-base font-semibold tracking-tight">{copy.verifyTitle}</h2>
              <p className="text-sm leading-relaxed text-muted">{copy.verifyDescription}</p>
            </div>
          </div>

          <div className="grid gap-1.5">
            <label className="text-sm font-medium" htmlFor={codeId}>
              {step === "totp" ? copy.code : copy.backupCode}
            </label>
            <input
              aria-describedby={error ? errorId : undefined}
              aria-invalid={error ? true : undefined}
              autoComplete="one-time-code"
              className={
                step === "totp"
                  ? "auth-input text-center font-mono text-lg tracking-[0.25em]"
                  : "auth-input font-mono"
              }
              disabled={pending}
              id={codeId}
              inputMode={step === "totp" ? "numeric" : "text"}
              key={step}
              maxLength={step === "totp" ? 6 : 64}
              name="code"
              onChange={handleCodeChange}
              placeholder={step === "totp" ? copy.codePlaceholder : copy.backupPlaceholder}
              required
              value={code}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-2 text-sm font-medium text-muted hover:text-foreground"
              disabled={pending}
              onClick={handleBackToLogin}
              type="button"
            >
              <ArrowLeft aria-hidden="true" size={15} />
              <span>{copy.backToLogin}</span>
            </button>
            <button
              className="inline-flex min-h-10 items-center rounded-full px-2 text-sm font-medium text-accent hover:underline"
              disabled={pending}
              onClick={handleToggleCodeMethod}
              type="button"
            >
              {step === "totp" ? copy.switchToBackup : copy.switchToTotp}
            </button>
          </div>
        </>
      )}

      {error && (
        <div className="auth-error" id={errorId} role="alert">
          <AlertCircle aria-hidden="true" className="mt-0.5 shrink-0" size={17} />
          <span>{error}</span>
        </div>
      )}

      <button
        className="button button--primary min-h-12 w-full text-base font-semibold"
        disabled={pending}
        type="submit"
      >
        {pending ? (
          <>
            <LoaderCircle aria-hidden="true" className="animate-spin" size={18} />
            <span>{copy.pending}</span>
          </>
        ) : step === "password" ? (
          <>
            <LogIn aria-hidden="true" size={18} strokeWidth={1.9} />
            <span>{copy.signIn}</span>
          </>
        ) : (
          <>
            <span>{copy.verify}</span>
            <ArrowRight aria-hidden="true" size={18} strokeWidth={1.9} />
          </>
        )}
      </button>
    </form>
  );
}
