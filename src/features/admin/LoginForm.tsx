"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, Heading, Notice } from "@/ui/primitives";
import { Field } from "@/ui/primitives/Field";
import { api } from "./utils";
import styles from "./admin.module.css";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    const res = await api("/api/v1/admin/session", { method: "POST", json: { email: form.get("email"), password: form.get("password") } });
    setBusy(false);
    if (!res.ok) return setError(res.error?.message ?? "No se pudo iniciar sesión");
    router.replace("/admin");
    router.refresh();
  }

  return (
    <div className={styles.loginWrap}>
      <form onSubmit={onSubmit} className={styles.loginCard}>
        <Heading as="h1" size="md">
          Acceso administración
        </Heading>
        <Field>
          <Field.Label required>Email</Field.Label>
          <Field.Input name="email" type="email" autoComplete="username" required />
        </Field>
        <Field>
          <Field.Label required>Contraseña</Field.Label>
          <Field.Input name="password" type="password" autoComplete="current-password" required />
        </Field>
        {error && <Notice tone="danger">{error}</Notice>}
        <Button type="submit" disabled={busy} block>
          {busy ? "Entrando…" : "Entrar"}
        </Button>
      </form>
    </div>
  );
}
