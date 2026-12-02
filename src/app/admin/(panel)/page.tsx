import Link from "next/link";
import { COLLECTIONS } from "@/core/domain/content/collections";
import { REQUEST_STATUS_LABEL, REQUEST_TYPE_LABEL } from "@/core/domain/requests";
import { getContainer } from "@/core/infrastructure/container";
import { Badge, Heading } from "@/ui/primitives";
import styles from "@/features/admin/admin.module.css";

const HREF: Record<string, string> = { company: "/admin/company" };

export default async function DashboardPage() {
  const s = await (await getContainer()).dashboard.summary();
  return (
    <>
      <div className={styles.pageHead}>
        <Heading as="h1" size="md">
          Panel
        </Heading>
      </div>
      <div className={styles.cards}>
        {s.collections
          .filter((c) => c.key !== "company")
          .map((c) => (
            <Link key={c.key} href={HREF[c.key] ?? `/admin/${c.key}`} className={styles.stat}>
              <span className={styles.statValue}>{c.total}</span>
              <span>{COLLECTIONS[c.key].label}</span>
              <span className={styles.sub}>
                {c.published} publicados · {c.draft} borradores{c.pending ? ` · ${c.pending} con cambios` : ""}
              </span>
            </Link>
          ))}
        <Link href="/admin/requests" className={styles.stat}>
          <span className={styles.statValue}>{s.requests.new}</span>
          <span>Solicitudes nuevas</span>
          <span className={styles.sub}>{s.requests.total} en total</span>
        </Link>
      </div>
      <div className={styles.cols2}>
        <section className={styles.panel}>
          <Heading as="h2" size="sm">
            Últimas solicitudes
          </Heading>
          <ul className={styles.log} style={{ marginTop: "var(--space-3)" }}>
            {s.recentRequests.length === 0 && <li className={styles.sub}>Sin solicitudes todavía.</li>}
            {s.recentRequests.map((r) => (
              <li key={r.id}>
                <Link href="/admin/requests">
                  <strong>{r.reference}</strong>
                </Link>{" "}
                <Badge>{REQUEST_TYPE_LABEL[r.type]}</Badge> {r.contact.name} · <Badge tone={r.status === "new" ? "brand" : "neutral"}>{REQUEST_STATUS_LABEL[r.status]}</Badge>
              </li>
            ))}
          </ul>
        </section>
        <section className={styles.panel}>
          <Heading as="h2" size="sm">
            Actividad reciente
          </Heading>
          <ul className={styles.log} style={{ marginTop: "var(--space-3)" }}>
            {s.activity.length === 0 && <li className={styles.sub}>Sin actividad.</li>}
            {s.activity.map((a, i) => (
              <li key={i}>
                <time>{new Date(a.at).toLocaleString("es-ES")}</time>
                {a.action} {a.collection ? `· ${a.collection}` : ""} {a.detail ? `(${a.detail})` : ""}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
