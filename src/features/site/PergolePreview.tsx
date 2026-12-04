"use client";

import { PergoleConfig } from "./PergoleConfigurator";
import styles from "./PergolePreview.module.css";

interface PergolePreviewProps {
  config: PergoleConfig;
  metrics: {
    areaM2: string;
    perimeterM: string;
  };
}

export function PergolePreview({ config, metrics }: PergolePreviewProps) {
  const getModelIcon = (model: string) => {
    switch (model) {
      case "origen":
        return "⬜"; // Cuadrado independiente
      case "adosada":
        return "⬜︎"; // Cuadrado con lado fijo
      case "modular":
        return "⬜⬜"; // Dos cuadrados
      default:
        return "⬜";
    }
  };

  const getCoverageColor = (coverage: string) => {
    switch (coverage) {
      case "lamas":
        return "#8b7355";
      case "tela":
        return "#c9b8a8";
      case "vidrio":
        return "#b0d4e8";
      default:
        return "#d0cbc1";
    }
  };

  const getCoverageLabel = (coverage: string) => {
    switch (coverage) {
      case "lamas":
        return "Lamas de madera";
      case "tela":
        return "Tela retráctil";
      case "vidrio":
        return "Vidrio templado";
      default:
        return coverage;
    }
  };

  const getDimensionsRatio = () => {
    const ratio = config.width / config.depth;
    return { ratio, isWide: ratio > 1 };
  };

  const { isWide } = getDimensionsRatio();

  return (
    <div className={styles.preview}>
      <h3>Vista previa</h3>

      {/* Visualización 3D simplificada */}
      <div className={styles.viewport}>
        <svg
          viewBox="0 0 400 300"
          className={styles.svg}
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Fondo perspectiva */}
          <defs>
            <linearGradient id="skyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#e8f4f8" />
              <stop offset="100%" stopColor="#c9dfe8" />
            </linearGradient>
            <linearGradient id="groundGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#d4c9b8" />
              <stop offset="100%" stopColor="#b8a89c" />
            </linearGradient>
          </defs>

          {/* Cielo */}
          <rect width="400" height="150" fill="url(#skyGradient)" />
          {/* Suelo */}
          <rect y="150" width="400" height="150" fill="url(#groundGradient)" />

          {/* Estructura base */}
          {config.model === "origen" && (
            <>
              {/* Postes */}
              <rect x="80" y="140" width="8" height="80" fill="#414125" />
              <rect x="312" y="140" width="8" height="80" fill="#414125" />
              {/* Vigas */}
              <rect x="80" y="140" width="240" height="8" fill="#5a5847" />
              <rect x="80" y="208" width="240" height="8" fill="#5a5847" />
            </>
          )}

          {config.model === "adosada" && (
            <>
              {/* Pared (línea izquierda) */}
              <rect x="40" y="100" width="6" height="120" fill="#8b7355" />
              {/* Postes */}
              <rect x="300" y="140" width="8" height="80" fill="#414125" />
              {/* Vigas */}
              <rect x="46" y="140" width="262" height="8" fill="#5a5847" />
              <rect x="46" y="208" width="262" height="8" fill="#5a5847" />
            </>
          )}

          {config.model === "modular" && (
            <>
              {/* Dos módulos */}
              {/* Módulo 1 */}
              <rect x="60" y="140" width="8" height="80" fill="#414125" />
              <rect x="175" y="140" width="8" height="80" fill="#414125" />
              <rect x="60" y="140" width="123" height="8" fill="#5a5847" />
              <rect x="60" y="208" width="123" height="8" fill="#5a5847" />
              {/* Módulo 2 */}
              <rect x="225" y="140" width="8" height="80" fill="#414125" />
              <rect x="332" y="140" width="8" height="80" fill="#414125" />
              <rect x="225" y="140" width="115" height="8" fill="#5a5847" />
              <rect x="225" y="208" width="115" height="8" fill="#5a5847" />
            </>
          )}

          {/* Cobertura */}
          <rect
            x="80"
            y="130"
            width="240"
            height="20"
            fill={getCoverageColor(config.coverage)}
            opacity="0.9"
            strokeWidth="2"
            stroke="#333"
          />

          {/* Patrón de lamas */}
          {config.coverage === "lamas" && (
            <>
              <line x1="100" y1="130" x2="100" y2="150" stroke="#6b5345" strokeWidth="1" />
              <line x1="130" y1="130" x2="130" y2="150" stroke="#6b5345" strokeWidth="1" />
              <line x1="160" y1="130" x2="160" y2="150" stroke="#6b5345" strokeWidth="1" />
              <line x1="190" y1="130" x2="190" y2="150" stroke="#6b5345" strokeWidth="1" />
              <line x1="220" y1="130" x2="220" y2="150" stroke="#6b5345" strokeWidth="1" />
              <line x1="250" y1="130" x2="250" y2="150" stroke="#6b5345" strokeWidth="1" />
              <line x1="280" y1="130" x2="280" y2="150" stroke="#6b5345" strokeWidth="1" />
              <line x1="310" y1="130" x2="310" y2="150" stroke="#6b5345" strokeWidth="1" />
            </>
          )}
        </svg>
      </div>

      {/* Especificaciones */}
      <div className={styles.specs}>
        <div className={styles.specRow}>
          <span className={styles.label}>Modelo:</span>
          <span className={styles.value}>
            {config.model === "origen" && "Autoportante Origen"}
            {config.model === "adosada" && "Adosada"}
            {config.model === "modular" && "Modular"}
          </span>
        </div>

        <div className={styles.specRow}>
          <span className={styles.label}>Dimensiones:</span>
          <span className={styles.value}>
            {config.width}cm × {config.depth}cm ({metrics.areaM2}m²)
          </span>
        </div>

        <div className={styles.specRow}>
          <span className={styles.label}>Perímetro:</span>
          <span className={styles.value}>{metrics.perimeterM}m</span>
        </div>

        <div className={styles.specRow}>
          <span className={styles.label}>Cobertura:</span>
          <span className={styles.value}>{getCoverageLabel(config.coverage)}</span>
        </div>

        {config.coverageMaterial && (
          <div className={styles.specRow}>
            <span className={styles.label}>Material:</span>
            <span className={styles.value}>{config.coverageMaterial}</span>
          </div>
        )}

        {config.finish && (
          <div className={styles.specRow}>
            <span className={styles.label}>Acabado:</span>
            <span className={styles.value}>{config.finish}</span>
          </div>
        )}

        {config.accessories.length > 0 && (
          <div className={styles.specRow}>
            <span className={styles.label}>Complementos:</span>
            <span className={styles.value}>{config.accessories.length} seleccionados</span>
          </div>
        )}
      </div>
    </div>
  );
}
