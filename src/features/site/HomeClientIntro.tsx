"use client";

import { useEffect, useState } from "react";
import styles from "./LogoIntro.module.css";

export function HomeClientIntro() {
  const [isPlaying, setIsPlaying] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    // Detectar preferencia de movimiento reducido
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);

    if (mediaQuery.matches) {
      setIsPlaying(false);
      return;
    }

    // Si el video ya se ha mostrado en esta sesión, omitir
    const hasShownIntro = sessionStorage.getItem("wood-origen-intro-shown");
    if (hasShownIntro) {
      setIsPlaying(false);
      return;
    }

    // Marcar que se ha mostrado el intro
    sessionStorage.setItem("wood-origen-intro-shown", "true");

    // Duración de la animación (aproximadamente 4 segundos)
    const timer = setTimeout(() => {
      setIsPlaying(false);
    }, 4500);

    return () => clearTimeout(timer);
  }, []);

  if (!isPlaying || prefersReducedMotion) {
    return null;
  }

  return (
    <div className={styles.overlay}>
      <video
        className={styles.video}
        autoPlay
        muted
        playsInline
        onEnded={() => {
          setIsPlaying(false);
        }}
      >
        <source src="/brand/WO_despliegue_lineal_V03.mp4" type="video/mp4" />
        Tu navegador no soporta video HTML5.
      </video>
      <button
        className={styles.skipButton}
        onClick={() => {
          setIsPlaying(false);
        }}
        aria-label="Omitir animación"
      >
        Omitir →
      </button>
    </div>
  );
}
