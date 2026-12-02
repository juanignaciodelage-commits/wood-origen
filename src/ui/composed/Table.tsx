import type { ReactNode } from "react";
import styles from "./Table.module.css";

/** Tabla compuesta: <Table><Table.Head>…</Table.Head><Table.Body>…</Table.Body></Table> */
function TableRoot({ children, empty }: { children: ReactNode; empty?: ReactNode }) {
  return (
    <div className={styles.wrap}>
      <table className={styles.table}>{children}</table>
      {empty ? <div className={styles.empty}>{empty}</div> : null}
    </div>
  );
}

export const Table = Object.assign(TableRoot, {
  Head: ({ children }: { children: ReactNode }) => (
    <thead>
      <tr>{children}</tr>
    </thead>
  ),
  Body: ({ children }: { children: ReactNode }) => <tbody>{children}</tbody>,
  Row: ({ children }: { children: ReactNode }) => <tr>{children}</tr>,
  Th: ({ children }: { children?: ReactNode }) => <th>{children}</th>,
  Td: ({ children, className }: { children?: ReactNode; className?: string }) => <td className={className}>{children}</td>,
});
