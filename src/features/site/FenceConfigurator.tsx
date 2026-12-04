"use client";

import { useState, useMemo } from "react";
import { FenceForm } from "./FenceForm";
import { FencePreview } from "./FencePreview";
import { FenceSummary } from "./FenceSummary";
import styles from "./FenceConfigurator.module.css";

export type FenceType = "valla-clasica" | "celosia-moderna" | "privacidad-total";
export type FenceMaterial = "madera-natural" | "madera-tratada" | "composite";
export type FenceHeight = "150" | "180" | "200";

export interface FenceConfig {
  type: FenceType;
  height: FenceHeight; // cm
  linearMeters: number; // metros lineales
  material: FenceMaterial;
  finish?: string;
  posts?: boolean;
  postSpacing: number; // cm
  foundation?: string;
  note?: string;
}

export function FenceConfigurator() {
  const [config, setConfig] = useState<FenceConfig>({
    type: "valla-clasica",
    height: "180",
    linearMeters: 10,
    material: "madera-natural",
    posts: true,
    postSpacing: 200,
  });

  // Calcular número de postes y materiales
  const metrics = useMemo(() => {
    const postCount = Math.ceil(config.linearMeters * 100 / config.postSpacing) + 1;
    const surfaceM2 = (config.linearMeters * parseInt(config.height)) / 100;
    const panelsCount = Math.ceil(config.linearMeters / 1); // Panel por metro

    return {
      postCount,
      surfaceM2: surfaceM2.toFixed(2),
      panelsCount,
      woodVolume: (parseFloat(config.height) / 100 * config.linearMeters * 0.03).toFixed(2), // m³ aprox
    };
  }, [config.linearMeters, config.height, config.postSpacing]);

  const handleConfigChange = (newConfig: Partial<FenceConfig>) => {
    setConfig((prev) => ({ ...prev, ...newConfig }));
  };

  return (
    <div className={styles.configurator}>
      <div className={styles.grid}>
        {/* Formulario */}
        <div className={styles.formSection}>
          <FenceForm config={config} onConfigChange={handleConfigChange} />
        </div>

        {/* Vista previa + resumen */}
        <div className={styles.previewSection}>
          <FencePreview config={config} metrics={metrics} />
          <FenceSummary config={config} metrics={metrics} />
        </div>
      </div>
    </div>
  );
}
