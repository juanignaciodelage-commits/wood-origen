import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./Notice.module.css";

export function Notice({ tone = "neutral", children }: { tone?: "neutral" | "success" | "danger" | "warning"; children: ReactNode }) {
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={cx(styles.notice, tone !== "neutral" && styles[tone])}>
      {children}
    </div>
  );
}
