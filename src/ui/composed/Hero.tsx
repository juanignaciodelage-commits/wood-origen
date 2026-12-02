import type { ReactNode } from "react";
import { Container } from "../primitives/Layout";
import styles from "./Hero.module.css";

/** Hero compuesto: <Hero background={…}><Hero.Eyebrow/><Hero.Title/><Hero.Text/><Hero.Actions/><Hero.Highlights/></Hero> */
function HeroRoot({ background, children }: { background: ReactNode; children: ReactNode }) {
  return (
    <section className={styles.hero}>
      <div className={styles.bg}>{background}</div>
      <div className={styles.shade} />
      <Container>
        <div className={styles.content}>{children}</div>
      </Container>
    </section>
  );
}

export const Hero = Object.assign(HeroRoot, {
  Eyebrow: ({ children }: { children: ReactNode }) => <p className={styles.eyebrow}>{children}</p>,
  Title: ({ children }: { children: ReactNode }) => <h1 className={styles.title}>{children}</h1>,
  Text: ({ children }: { children: ReactNode }) => <p className={styles.text}>{children}</p>,
  Actions: ({ children }: { children: ReactNode }) => <div className={styles.actions}>{children}</div>,
  Highlights: ({ children }: { children: ReactNode }) => <div className={styles.highlights}>{children}</div>,
  Highlight: ({ icon, children }: { icon: ReactNode; children: ReactNode }) => (
    <div className={styles.highlight}>
      {icon}
      <span>{children}</span>
    </div>
  ),
});
