import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./Button.module.css";

type Variant = "primary" | "secondary" | "ghost" | "light" | "danger";
type Size = "sm" | "md" | "lg";

interface CommonProps {
  variant?: Variant;
  size?: Size;
  block?: boolean;
  children: ReactNode;
  className?: string;
}

const classes = ({ variant = "primary", size = "md", block, className }: CommonProps) =>
  cx(styles.button, styles[variant], size !== "md" && styles[size], block && styles.block, className);

export function Button({
  variant,
  size,
  block,
  className,
  type = "button",
  ...rest
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={classes({ variant, size, block, className, children: null })} {...rest} />;
}

export function ButtonLink({
  variant,
  size,
  block,
  className,
  href,
  children,
  external,
}: CommonProps & { href: string; external?: boolean }) {
  const cls = classes({ variant, size, block, className, children: null });
  if (external) {
    return (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}
