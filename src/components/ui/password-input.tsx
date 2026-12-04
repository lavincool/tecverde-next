"use client";

import { Eye, EyeOff, Lock } from "lucide-react";
import { useCallback, useState } from "react";

import type { ChangeEvent } from "react";

/** Password input with an accessible visibility toggle button and optional leading lock icon. */
export function PasswordInput({
  id,
  name,
  value,
  defaultValue,
  onChange,
  placeholder,
  autoComplete,
  required = false,
  disabled = false,
  minLength,
  maxLength,
  ariaDescribedBy,
  ariaInvalid = false,
  withIcon = false,
  showLabel,
  hideLabel,
  className,
}: {
  id: string;
  name: string;
  value?: string | undefined;
  defaultValue?: string | undefined;
  onChange?: ((event: ChangeEvent<HTMLInputElement>) => void) | undefined;
  placeholder?: string | undefined;
  autoComplete?: string | undefined;
  required?: boolean;
  disabled?: boolean;
  minLength?: number | undefined;
  maxLength?: number | undefined;
  ariaDescribedBy?: string | undefined;
  ariaInvalid?: boolean | undefined;
  withIcon?: boolean;
  showLabel: string;
  hideLabel: string;
  className?: string | undefined;
}) {
  const [visible, setVisible] = useState(false);

  const toggle = useCallback(() => {
    setVisible((current) => !current);
  }, []);

  const toggleLabel = visible ? hideLabel : showLabel;

  return (
    <div className="auth-input-wrap">
      {withIcon && (
        <span aria-hidden="true" className="auth-input-icon">
          <Lock size={17} strokeWidth={1.8} />
        </span>
      )}
      <input
        aria-describedby={ariaDescribedBy}
        aria-invalid={ariaInvalid ? true : undefined}
        autoCapitalize="none"
        autoComplete={autoComplete}
        className={className ?? "auth-input"}
        data-has-icon={withIcon ? "true" : undefined}
        data-has-toggle="true"
        defaultValue={defaultValue}
        disabled={disabled}
        id={id}
        maxLength={maxLength}
        minLength={minLength}
        name={name}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        spellCheck={false}
        type={visible ? "text" : "password"}
        value={value}
      />
      <button
        aria-label={toggleLabel}
        aria-pressed={visible}
        className="password-toggle"
        disabled={disabled}
        onClick={toggle}
        title={toggleLabel}
        type="button"
      >
        {visible ? (
          <EyeOff aria-hidden="true" size={18} strokeWidth={1.8} />
        ) : (
          <Eye aria-hidden="true" size={18} strokeWidth={1.8} />
        )}
      </button>
    </div>
  );
}
