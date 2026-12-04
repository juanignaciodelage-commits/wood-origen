"use client";

import { PergoleConfig, PergoleModel, CoverageType } from "./PergoleConfigurator";
import styles from "./PergoleForm.module.css";

const MODELS: Record<PergoleModel, { name: string; description: string }> = {
  origen: {
    name: "Autoportante Origen",
    description: "Estructura independiente, sin fijación a vivienda. Moderna y versátil.",
  },
  adosada: {
    name: "Adosada",
    description: "Integrada en la vivienda. Comparte una pared y ahorra estructura.",
  },
  modular: {
    name: "Modular",
    description: "Ampliable. Combina módulos para espacios grandes.",
  },
};

const COVERAGE_OPTIONS: Record<CoverageType, { name: string; materials: string[] }> = {
  lamas: {
    name: "Lamas de madera",
    materials: ["Lamas fijas (sombra controlada)", "Lamas orientables (luz variable)"],
  },
  tela: {
    name: "Tela retráctil",
    materials: ["Tela básica", "Tela técnica anti-UV", "Tela Premium"],
  },
  vidrio: {
    name: "Vidrio templado",
    materials: ["Vidrio transparente", "Vidrio translúcido", "Vidrio tintado"],
  },
};

const FINISHES = ["Madera natural tratada", "Madera grisácea", "Madera oscura", "Metalizado"];
const ACCESSORIES = [
  "Iluminación LED integrada",
  "Calefactor de exterior",
  "Sistema de cortinas",
  "Protección lateral",
  "Suelo elevado de madera",
];

interface PergoleFormProps {
  config: PergoleConfig;
  onConfigChange: (config: Partial<PergoleConfig>) => void;
}

export function PergoleForm({ config, onConfigChange }: PergoleFormProps) {
  const handleModelChange = (model: PergoleModel) => {
    onConfigChange({ model });
  };

  const handleDimensionChange = (key: "width" | "depth", value: number) => {
    onConfigChange({ [key]: value });
  };

  const handleCoverageChange = (coverage: CoverageType) => {
    onConfigChange({ coverage, coverageMaterial: undefined });
  };

  const handleAccessoryToggle = (accessory: string) => {
    const accessories = config.accessories.includes(accessory)
      ? config.accessories.filter((a) => a !== accessory)
      : [...config.accessories, accessory];
    onConfigChange({ accessories });
  };

  return (
    <form className={styles.form}>
      {/* 1. Modelo */}
      <section className={styles.section}>
        <h3>1. Tipo de Pérgola</h3>
        <div className={styles.modelGrid}>
          {Object.entries(MODELS).map(([key, model]) => (
            <label
              key={key}
              className={`${styles.modelOption} ${config.model === key ? styles.selected : ""}`}
            >
              <input
                type="radio"
                name="model"
                value={key}
                checked={config.model === key}
                onChange={() => handleModelChange(key as PergoleModel)}
              />
              <div className={styles.modelContent}>
                <strong>{model.name}</strong>
                <p>{model.description}</p>
              </div>
            </label>
          ))}
        </div>
      </section>

      {/* 2. Dimensiones */}
      <section className={styles.section}>
        <h3>2. Dimensiones</h3>
        <div className={styles.dimensionGrid}>
          <div className={styles.dimensionInput}>
            <label htmlFor="width">Ancho (cm)</label>
            <input
              id="width"
              type="range"
              min="200"
              max="800"
              step="50"
              value={config.width}
              onChange={(e) => handleDimensionChange("width", parseInt(e.target.value))}
            />
            <span className={styles.value}>{config.width} cm</span>
          </div>
          <div className={styles.dimensionInput}>
            <label htmlFor="depth">Profundidad (cm)</label>
            <input
              id="depth"
              type="range"
              min="200"
              max="600"
              step="50"
              value={config.depth}
              onChange={(e) => handleDimensionChange("depth", parseInt(e.target.value))}
            />
            <span className={styles.value}>{config.depth} cm</span>
          </div>
        </div>
      </section>

      {/* 3. Cobertura */}
      <section className={styles.section}>
        <h3>3. Cobertura</h3>
        <div className={styles.coverageGrid}>
          {Object.entries(COVERAGE_OPTIONS).map(([key, option]) => (
            <label
              key={key}
              className={`${styles.coverageOption} ${config.coverage === key ? styles.selected : ""}`}
            >
              <input
                type="radio"
                name="coverage"
                value={key}
                checked={config.coverage === key}
                onChange={() => handleCoverageChange(key as CoverageType)}
              />
              <div className={styles.coverageContent}>
                <strong>{option.name}</strong>
                <div className={styles.materials}>
                  {option.materials.map((material, idx) => (
                    <span key={idx}>{material}</span>
                  ))}
                </div>
              </div>
            </label>
          ))}
        </div>

        {/* Material específico de cobertura */}
        {config.coverage && (
          <div className={styles.materialSelect}>
            <label htmlFor="material">Material específico</label>
            <select
              id="material"
              value={config.coverageMaterial || ""}
              onChange={(e) => onConfigChange({ coverageMaterial: e.target.value })}
            >
              <option value="">Selecciona material...</option>
              {COVERAGE_OPTIONS[config.coverage].materials.map((material, idx) => (
                <option key={idx} value={material}>
                  {material}
                </option>
              ))}
            </select>
          </div>
        )}
      </section>

      {/* 4. Acabados */}
      <section className={styles.section}>
        <h3>4. Acabados</h3>
        <div className={styles.finishGrid}>
          {FINISHES.map((finish) => (
            <label key={finish} className={styles.finishOption}>
              <input
                type="radio"
                name="finish"
                value={finish}
                checked={config.finish === finish}
                onChange={() => onConfigChange({ finish })}
              />
              <span>{finish}</span>
            </label>
          ))}
        </div>
      </section>

      {/* 5. Complementos */}
      <section className={styles.section}>
        <h3>5. Complementos opcionales</h3>
        <div className={styles.accessoryGrid}>
          {ACCESSORIES.map((accessory) => (
            <label key={accessory} className={styles.accessoryOption}>
              <input
                type="checkbox"
                checked={config.accessories.includes(accessory)}
                onChange={() => handleAccessoryToggle(accessory)}
              />
              <span>{accessory}</span>
            </label>
          ))}
        </div>
      </section>

      {/* 6. Notas adicionales */}
      <section className={styles.section}>
        <h3>6. Notas adicionales</h3>
        <textarea
          className={styles.textarea}
          placeholder="Describe cualquier requisito especial, limitaciones del espacio o preferencias..."
          value={config.note || ""}
          onChange={(e) => onConfigChange({ note: e.target.value })}
          rows={3}
        />
      </section>
    </form>
  );
}
