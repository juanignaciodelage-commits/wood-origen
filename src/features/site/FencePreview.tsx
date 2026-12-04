"use client";

import { FenceConfig } from "./FenceConfigurator";
import styles from "./FencePreview.module.css";

interface FencePreviewProps {
  config: FenceConfig;
  metrics: {
    postCount: number;
    surfaceM2: string;
    panelsCount: number;
    woodVolume: string;
  };
}

export function FencePreview({ config, metrics }: FencePreviewProps) {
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

  const getMaterialColor = (material: string) => {
    switch (material) {
      case "madera-natural":
        return "#a68265";
      case "madera-tratada":
        return "#8b7355";
      case "composite":
        return "#6b6b6b";
      default:
        return "#d0cbc1";
    }
  };

  const heightPx = (parseInt(config.height) / 2);

  return (
    <div className={styles.preview}>
      <h3>Vista previa</h3>

      {/* Visualización SVG */}
      <div className={styles.viewport}>
        <svg
          viewBox="0 0 400 300"
          className={styles.svg}
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Fondo */}
          <defs>
            <linearGradient id="skyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#e8f4f8" />
              <stop offset="100%" stopColor="#c9dfe8" />
            </linearGradient>
            <linearGradient id="groundGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#d4c9b8" />
              <stop offset="100%" stopColor="#b8a89c" />
            </linearGradient>
            <pattern id="celosiaPattern" patternUnits="userSpaceOnUse" width="10" height="10">
              <rect width="10" height="10" fill={getMaterialColor(config.material)} opacity="0.6" />
              <circle cx="5" cy="5" r="3" fill="white" opacity="0.4" />
            </pattern>
          </defs>

          <rect width="400" height="150" fill="url(#skyGradient)" />
          <rect y="150" width="400" height="150" fill="url(#groundGradient)" />

          {/* Postes */}
          {[40, 150, 260, 370].map((x, i) => (
            <rect key={`post-${i}`} x={x} y={100 - heightPx} width="8" height={heightPx + 50} fill="#414125" />
          ))}

          {/* Valla/Celosía entre postes */}
          {config.type === "valla-clasica" && (
            <>
              {[40, 150, 260].map((x, i) => (
                <g key={`valla-${i}`}>
                  <rect
                    x={x + 8}
                    y={100 - heightPx}
                    width="102"
                    height={heightPx}
                    fill={getMaterialColor(config.material)}
                    opacity="0.9"
                  />
                  {[0, 20, 40, 60, 80, 100].map((offset) => (
                    <line
                      key={offset}
                      x1={x + 20 + offset}
                      y1={100 - heightPx}
                      x2={x + 20 + offset}
                      y2={100}
                      stroke="#333"
                      strokeWidth="1"
                      opacity="0.5"
                    />
                  ))}
                </g>
              ))}
            </>
          )}

          {config.type === "celosia-moderna" && (
            <>
              {[40, 150, 260].map((x, i) => (
                <rect
                  key={`celosia-${i}`}
                  x={x + 8}
                  y={100 - heightPx}
                  width="102"
                  height={heightPx}
                  fill="url(#celosiaPattern)"
                />
              ))}
            </>
          )}

          {config.type === "privacidad-total" && (
            <>
              {[40, 150, 260].map((x, i) => (
                <rect
                  key={`privacidad-${i}`}
                  x={x + 8}
                  y={100 - heightPx}
                  width="102"
                  height={heightPx}
                  fill={getMaterialColor(config.material)}
                  opacity="0.95"
                />
              ))}
            </>
          )}
        </svg>
      </div>

      {/* Especificaciones */}
      <div className={styles.specs}>
        <div className={styles.specRow}>
          <span className={styles.label}>Tipo:</span>
          <span className={styles.value}>{getTypeLabel(config.type)}</span>
        </div>

        <div className={styles.specRow}>
          <span className={styles.label}>Altura:</span>
          <span className={styles.value}>{config.height} cm</span>
        </div>

        <div className={styles.specRow}>
          <span className={styles.label}>Metros lineales:</span>
          <span className={styles.value}>{config.linearMeters} m</span>
        </div>

        <div className={styles.specRow}>
          <span className={styles.label}>Superficie:</span>
          <span className={styles.value}>{metrics.surfaceM2} m²</span>
        </div>

        <div className={styles.specRow}>
          <span className={styles.label}>Postes:</span>
          <span className={styles.value}>{metrics.postCount} unidades</span>
        </div>

        <div className={styles.specRow}>
          <span className={styles.label}>Volumen de madera:</span>
          <span className={styles.value}>~{metrics.woodVolume} m³</span>
        </div>
      </div>
    </div>
  );
}
