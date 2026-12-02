import type { ReactNode } from "react";
import styles from "./Accordion.module.css";

/** Acordeón accesible basado en <details>; funciona sin JavaScript. */
function AccordionRoot({ children }: { children: ReactNode }) {
  return <div className={styles.accordion}>{children}</div>;
}

export const Accordion = Object.assign(AccordionRoot, {
  Item: ({ title, children }: { title: ReactNode; children: ReactNode }) => (
    <details className={styles.item}>
      <summary className={styles.trigger}>{title}</summary>
      <div className={styles.content}>{children}</div>
    </details>
  ),
});
