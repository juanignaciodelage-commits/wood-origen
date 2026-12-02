import type { ElementType, ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./Typography.module.css";

export function Heading({
  as: Tag = "h2",
  size = "md",
  children,
  className,
  id,
}: {
  as?: "h1" | "h2" | "h3" | "h4";
  size?: "xl" | "lg" | "md" | "sm" | "xs";
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <Tag id={id} className={cx(styles.heading, styles[size], className)}>
      {children}
    </Tag>
  );
}

export function Text({
  as: Tag = "p",
  size = "md",
  tone,
  strong,
  eyebrow,
  children,
  className,
}: {
  as?: ElementType;
  size?: "lg" | "md" | "sm" | "xs";
  tone?: "muted" | "brand";
  strong?: boolean;
  eyebrow?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Tag className={cx(styles.text, styles[`text-${size}`], tone && styles[tone], strong && styles.strong, eyebrow && styles.eyebrow, className)}>
      {children}
    </Tag>
  );
}
