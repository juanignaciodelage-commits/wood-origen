"use client";

import Link from "next/link";
import { FenceConfig } from "./FenceConfigurator";
import styles from "./FenceSummary.module.css";

interface FenceSummaryProps {
  config: FenceConfig;
  metrics: {
    postCount: number;
    surfaceM2: string;
    panelsCount: number;
    woodVolume: string;
  };
}

export function FenceSummary({ config, metrics }: FenceSummaryProps) {
  const handleRequestQuote = () => {
    const params = new URLSearchParams({
      tema: "valla",
      tipo: config.type,
      altura: config.height,
      metraje: config.linearMeters.toString(),
      material: config.material,
      acabado: config.finish || "",
      cimentacion: config.foundation || "",
      notas: config.note || "",
    });

    window.location.href = `/contacto?${params.toString()}`;
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "valla-clasica":
        return "Valla clásica";
      case "celosia-moderna":
        return "Celosía moderna";
      case "privacidad-total":
        return "Privacidad total";
      default:
        return type;
    }
  };

  return (
    <div className={styles.summary}>
      <h3>Resumen de tu valla</h3>

      <div className={styles.content}>
        <div className={styles.item}>
          <span className={styles.icon}>🛡️</span>
          <div>
            <strong>Tipo</strong>
            <p>{getTypeLabel(config.type)}</p>
          </div>
        </div>

        <div className={styles.item}>
          <span className={styles.icon}>📏</span>
          <div>
            <strong>Dimensiones</strong>
            <p>
              {config.linearMeters}m × {config.height}cm = {metrics.surfaceM2}m²
            </p>
          </div>
        </div>

        <div className={styles.item}>
          <span className={styles.icon}>🌳</span>
          <div>
            <strong>Materiales</strong>
            <p>
              {config.material === "madera-natural" && "Madera natural"}
              {config.material === "madera-tratada" && "Madera tratada"}
              {config.material === "composite" && "Composite"}
              {config.finish && ` - ${config.finish}`}
            </p>
          </div>
        </div>

        <div className={styles.item}>
          <span className={styles.icon}>⚒️</span>
          <div>
            <strong>Instalación</strong>
            <p>{metrics.postCount} postes + {config.foundation || "Por especificar"}</p>
          </div>
        </div>

        {config.note && (
          <div className={styles.item}>
            <span className={styles.icon}>📝</span>
            <div>
              <strong>Notas</strong>
              <p>{config.note}</p>
            </div>
          </div>
        )}
      </div>

      <div className={styles.cta}>
        <p className={styles.ctaText}>
          Calcula tu presupuesto enviándonos esta configuración. Nuestro equipo revisará el terreno y te hará una propuesta personalizada.
        </p>
        <button className={styles.button} onClick={handleRequestQuote}>
          Solicitar presupuesto →
        </button>
        <p className={styles.support}>
          ¿Tienes dudas? <Link href="/contacto">Contacta con nuestro equipo</Link>
        </p>
      </div>
    </div>
  );
}
