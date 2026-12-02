"use client";

import { createContext, useContext, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cx } from "@/lib/cx";
import styles from "./Field.module.css";

interface FieldCtx {
  id: string;
  invalid: boolean;
  describedBy: string | undefined;
}
const Ctx = createContext<FieldCtx | null>(null);
const useField = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("Field.* debe usarse dentro de <Field>");
  return c;
};

/** Field compuesto: <Field error><Field.Label/><Field.Input/><Field.Hint/><Field.Error/></Field> */
function FieldRoot({ children, error, className }: { children: ReactNode; error?: string | null; className?: string }) {
  const id = useId();
  return (
    <Ctx.Provider value={{ id, invalid: !!error, describedBy: error ? `${id}-error` : `${id}-hint` }}>
      <div className={cx(styles.field, className)}>
        {children}
        {error ? <FieldError>{error}</FieldError> : null}
      </div>
    </Ctx.Provider>
  );
}

function Label({ children, required }: { children: ReactNode; required?: boolean }) {
  const { id } = useField();
  return (
    <label htmlFor={id} className={cx(styles.label, required && styles.required)}>
      {children}
    </label>
  );
}

function Hint({ children }: { children: ReactNode }) {
  const { id } = useField();
  return (
    <span id={`${id}-hint`} className={styles.hint}>
      {children}
    </span>
  );
}

function FieldError({ children }: { children: ReactNode }) {
  const { id } = useField();
  return (
    <span id={`${id}-error`} className={styles.error} role="alert">
      {children}
    </span>
  );
}

function controlProps(c: FieldCtx, className?: string) {
  return { id: c.id, "aria-invalid": c.invalid || undefined, "aria-describedby": c.describedBy, className: cx(styles.control, c.invalid && styles.invalid, className) };
}

function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...controlProps(useField(), className)} {...rest} />;
}
function Textarea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...controlProps(useField(), className)} {...rest} />;
}
function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...controlProps(useField(), className)} {...rest}>
      {children}
    </select>
  );
}

export function Checkbox({ label, ...rest }: { label: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={styles.check}>
      <input type="checkbox" {...rest} />
      <span>{label}</span>
    </label>
  );
}

/** Campo trampa anti-bots: invisible para personas. */
export function Honeypot({ name = "website" }: { name?: string }) {
  return (
    <div className={styles.hp} aria-hidden="true">
      <label>
        No rellenar
        <input type="text" name={name} tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

export const Field = Object.assign(FieldRoot, { Label, Hint, Error: FieldError, Input, Textarea, Select });
