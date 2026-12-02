import type { ReactNode } from "react";
import { Container } from "../primitives/Layout";
import { cx } from "@/lib/cx";
import styles from "./Section.module.css";

/**
 * Section compuesta:
 * <Section><Section.Header><Section.Title/><Section.Description/><Section.Actions/></Section.Header>…</Section>
 */
function SectionRoot({
  children,
  tone,
  tight,
  id,
  labelledBy,
}: {
  children: ReactNode;
  tone?: "alt" | "inverse";
  tight?: boolean;
  id?: string;
  labelledBy?: string;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cx(styles.section, tone && styles[tone], tight && styles.tight)}>
      <Container>{children}</Container>
    </section>
  );
}

const Header = ({ children }: { children: ReactNode }) => <div className={styles.header}>{children}</div>;
const Text = ({ children }: { children: ReactNode }) => <div className={styles.headerText}>{children}</div>;
const Title = ({ children, id }: { children: ReactNode; id?: string }) => (
  <h2 id={id} className={styles.title}>
    {children}
  </h2>
);
const Description = ({ children }: { children: ReactNode }) => <p className={styles.description}>{children}</p>;
const Actions = ({ children }: { children: ReactNode }) => <div>{children}</div>;

export const Section = Object.assign(SectionRoot, { Header, Text, Title, Description, Actions });
