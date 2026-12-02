import type { ReactNode } from "react";
import { Breadcrumbs } from "@/ui/composed/Breadcrumbs";
import { Container } from "@/ui/primitives";
import styles from "./page.module.css";

export function PageHeader({
  crumbs,
  eyebrow,
  title,
  lead,
  children,
}: {
  crumbs?: { label: string; href?: string }[];
  eyebrow?: string;
  title: string;
  lead?: string;
  children?: ReactNode;
}) {
  return (
    <Container>
      <div className={styles.head}>
        {crumbs && <Breadcrumbs items={crumbs} />}
        {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
        <h1 className={styles.title}>{title}</h1>
        {lead && <p className={styles.lead}>{lead}</p>}
        {children}
      </div>
    </Container>
  );
}
