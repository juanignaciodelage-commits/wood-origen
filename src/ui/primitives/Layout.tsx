import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./Layout.module.css";

type Space = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
const gap = (g: Space) => `var(--space-${g})`;

export function Container({ narrow, children, className }: { narrow?: boolean; children: ReactNode; className?: string }) {
  return <div className={cx(styles.container, narrow && styles.narrow, className)}>{children}</div>;
}

export function Stack({
  gap: g = 4,
  align,
  children,
  className,
  as: Tag = "div",
}: {
  gap?: Space;
  align?: CSSProperties["alignItems"];
  children: ReactNode;
  className?: string;
  as?: "div" | "ul" | "section";
}) {
  return (
    <Tag className={cx(styles.stack, className)} style={{ gap: gap(g), alignItems: align }}>
      {children}
    </Tag>
  );
}

export function Row({
  gap: g = 3,
  justify,
  children,
  className,
}: {
  gap?: Space;
  justify?: CSSProperties["justifyContent"];
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx(styles.row, className)} style={{ gap: gap(g), justifyContent: justify }}>
      {children}
    </div>
  );
}

export function Grid({ cols = 3, gap: g = 5, children, className }: { cols?: 1 | 2 | 3 | 4 | 5 | 6; gap?: Space; children: ReactNode; className?: string }) {
  return (
    <div className={cx(styles.grid, className)} style={{ "--grid-cols": cols, "--grid-gap": gap(g) } as CSSProperties}>
      {children}
    </div>
  );
}
