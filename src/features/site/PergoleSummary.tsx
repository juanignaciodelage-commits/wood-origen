"use client";

import Link from "next/link";
import { PergoleConfig } from "./PergoleConfigurator";
import styles from "./PergoleSummary.module.css";

interface PergoleSummaryProps {
  config: PergoleConfig;
  metrics: {
    areaM2: string;
    perimeterM: string;
  };
}

export function PergoleSummary({ config, metrics }: PergoleSummaryProps) {
  const handleRequestQuote = () => {
    // Serializar configuración en URL para pasar a contacto
    const params = new URLSearchParams({
      tema: "pergola",
      modelo: config.model,
      ancho: config.width.toString(),
      profundidad: config.depth.toString(),
      cobertura: config.coverage,
      material: config.coverageMaterial || "",
      acabado: config.finish || "",
      complementos: config.accessories.join(", "),
      notas: config.note || "",
    });

    // Redirigir a página de contacto con parámetros
    window.location.href = `/contacto?${params.toString()}`;
  };

  return (
    <div className={styles.summary}>
      <h3>Resumen de tu configuración</h3>

      <div className={styles.content}>
        {/* Modelo */}
        <div className={styles.item}>
          <span className={styles.icon}>📐</span>
          <div>
            <strong>Modelo</strong>
            <p>
              {config.model === "origen" && "Autoportante Origen"}
              {config.model === "adosada" && "Adosada"}
              {config.model === "modular" && "Modular"}
            </p>
          </div>
        </div>

        {/* Dimensiones */}
        <div className={styles.item}>
          <span className={styles.icon}>📏</span>
          <div>
            <strong>Superficie</strong>
            <p>
              {config.width}cm × {config.depth}cm = {metrics.areaM2}m²
            </p>
          </div>
        </div>

        {/* Cobertura */}
        <div className={styles.item}>
          <span className={styles.icon}>☂️</span>
          <div>
            <strong>Cobertura</strong>
            <p>
              {config.coverage === "lamas" && "Lamas de madera"}
              {config.coverage === "tela" && "Tela retráctil"}
              {config.coverage === "vidrio" && "Vidrio templado"}
              {config.coverageMaterial && ` - ${config.coverageMaterial}`}
            </p>
          </div>
        </div>

        {/* Acabado */}
        {config.finish && (
          <div className={styles.item}>
            <span className={styles.icon}>🎨</span>
            <div>
              <strong>Acabado</strong>
              <p>{config.finish}</p>
            </div>
          </div>
        )}

        {/* Complementos */}
        {config.accessories.length > 0 && (
          <div className={styles.item}>
            <span className={styles.icon}>✨</span>
            <div>
              <strong>Complementos</strong>
              <ul className={styles.list}>
                {config.accessories.map((acc) => (
                  <li key={acc}>{acc}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Notas */}
        {config.note && (
          <div className={styles.item}>
            <span className={styles.icon}>📝</span>
            <div>
              <strong>Notas adicionales</strong>
              <p>{config.note}</p>
            </div>
          </div>
        )}
      </div>

      {/* CTA */}
      <div className={styles.cta}>
        <p className={styles.ctaText}>
          ¿Te gustaría conocer el precio? Envía tu configuración a nuestro equipo y te haremos un presupuesto personalizado.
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
