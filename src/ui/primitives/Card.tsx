import Link from "next/link";
import type { CSSProperties, ElementType, ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./Card.module.css";

interface RootProps {
  children: ReactNode;
  href?: string;
  variant?: "default" | "flat" | "accent";
  padded?: boolean;
  className?: string;
  mediaRatio?: string;
}

/** Card compuesta: <Card><Card.Media/><Card.Body><Card.Title/><Card.Text/></Card.Body><Card.Footer/></Card> */
function CardRoot({ children, href, variant = "default", padded, className, mediaRatio }: RootProps) {
  const cls = cx(styles.card, href && styles.interactive, variant !== "default" && styles[variant], padded && styles.padded, className);
  const style = mediaRatio ? ({ "--card-media-ratio": mediaRatio } as CSSProperties) : undefined;
  if (href) {
    return (
      <Link href={href} className={cls} style={style}>
        {children}
      </Link>
    );
  }
  return (
    <div className={cls} style={style}>
      {children}
    </div>
  );
}

const Media = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cx(styles.media, className)}>{children}</div>
);
const Body = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cx(styles.body, className)}>{children}</div>
);
const Title = ({ children, as: Tag = "h3" }: { children: ReactNode; as?: ElementType }) => <Tag className={styles.title}>{children}</Tag>;
const Text = ({ children }: { children: ReactNode }) => <p className={styles.text}>{children}</p>;
const Footer = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cx(styles.footer, className)}>{children}</div>
);

export const Card = Object.assign(CardRoot, { Media, Body, Title, Text, Footer });
