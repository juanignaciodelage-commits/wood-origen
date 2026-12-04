"use client";

import { useState, useMemo } from "react";
import { PergolePreview } from "./PergolePreview";
import { PergoleForm } from "./PergoleForm";
import { PergoleSummary } from "./PergoleSummary";
import styles from "./PergoleConfigurator.module.css";

export type PergoleModel = "origen" | "adosada" | "modular";
export type CoverageType = "lamas" | "tela" | "vidrio";

export interface PergoleConfig {
  model: PergoleModel;
  width: number; // en cm
  depth: number; // en cm
  coverage: CoverageType;
  coverageMaterial?: string;
  finish?: string;
  accessories: string[];
  note?: string;
}

interface PergoleConfiguratorProps {}

export function PergoleConfigurator({}: PergoleConfiguratorProps) {
  const [config, setConfig] = useState<PergoleConfig>({
    model: "origen",
    width: 400,
    depth: 300,
    coverage: "lamas",
    accessories: [],
  });

  // Calcular área y materiales
  const metrics = useMemo(() => {
    const area = (config.width * config.depth) / 10000; // m²
    const perimeter = 2 * (config.width + config.depth) / 100; // metros lineales

    return {
      areaM2: area.toFixed(2),
      perimeterM: perimeter.toFixed(1),
    };
  }, [config.width, config.depth]);

  const handleConfigChange = (newConfig: Partial<PergoleConfig>) => {
    setConfig((prev) => ({ ...prev, ...newConfig }));
  };

  return (
    <div className={styles.configurator}>
      <div className={styles.grid}>
        {/* Formulario de configuración */}
        <div className={styles.formSection}>
          <PergoleForm config={config} onConfigChange={handleConfigChange} />
        </div>

        {/* Vista previa + resumen */}
        <div className={styles.previewSection}>
          <PergolePreview config={config} metrics={metrics} />
          <PergoleSummary config={config} metrics={metrics} />
        </div>
      </div>
    </div>
  );
}
