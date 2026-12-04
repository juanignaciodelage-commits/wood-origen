"use client";

import { FenceConfig, FenceType, FenceMaterial, FenceHeight } from "./FenceConfigurator";
import styles from "./FenceForm.module.css";

const FENCE_TYPES: Record<FenceType, { name: string; description: string }> = {
  "valla-clasica": {
    name: "Valla clásica",
    description: "Tablones verticales, diseño tradicional con carácter.",
  },
  "celosia-moderna": {
    name: "Celosía moderna",
    description: "Patrones reticulados, luz filtrada y privacidad visual.",
  },
  "privacidad-total": {
    name: "Privacidad total",
    description: "Paneles sólidos, bloquea vistas y ruido exterior.",
  },
};

const HEIGHTS: Record<FenceHeight, string> = {
  "150": "1.50 m",
  "180": "1.80 m",
  "200": "2.00 m",
};

const MATERIALS: Record<FenceMaterial, { name: string; color: string }> = {
  "madera-natural": { name: "Madera natural", color: "#a68265" },
  "madera-tratada": { name: "Madera tratada", color: "#8b7355" },
  composite: { name: "Composite", color: "#6b6b6b" },
};

const FINISHES = [
  "Natural sin tratar",
  "Barnizado claro",
  "Grisáceo oxidado",
  "Oscuro profesional",
];
const FOUNDATIONS = [
  "Concreto en profundidad",
  "Anclaje en solera existente",
  "Montaje sobre adoquines",
];

interface FenceFormProps {
  config: FenceConfig;
  onConfigChange: (config: Partial<FenceConfig>) => void;
}

export function FenceForm({ config, onConfigChange }: FenceFormProps) {
  return (
    <form className={styles.form}>
      {/* 1. Tipo */}
      <section className={styles.section}>
        <h3>1. Tipo de valla</h3>
        <div className={styles.typeGrid}>
          {Object.entries(FENCE_TYPES).map(([key, type]) => (
            <label
              key={key}
              className={`${styles.typeOption} ${config.type === key ? styles.selected : ""}`}
            >
              <input
                type="radio"
                name="type"
                value={key}
                checked={config.type === key}
                onChange={() => onConfigChange({ type: key as FenceType })}
              />
              <div className={styles.typeContent}>
                <strong>{type.name}</strong>
                <p>{type.description}</p>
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
            <label>Altura</label>
            <div className={styles.heightOptions}>
              {Object.entries(HEIGHTS).map(([key, label]) => (
                <label key={key} className={styles.heightOption}>
                  <input
                    type="radio"
                    name="height"
                    value={key}
                    checked={config.height === key}
                    onChange={() => onConfigChange({ height: key as FenceHeight })}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className={styles.dimensionInput}>
            <label htmlFor="linearMeters">Metros lineales</label>
            <input
              id="linearMeters"
              type="range"
              min="1"
              max="100"
              step="1"
              value={config.linearMeters}
              onChange={(e) => onConfigChange({ linearMeters: parseInt(e.target.value) })}
            />
            <span className={styles.value}>{config.linearMeters} m</span>
          </div>

          <div className={styles.dimensionInput}>
            <label htmlFor="postSpacing">Separación entre postes (cm)</label>
            <select
              id="postSpacing"
              value={config.postSpacing}
              onChange={(e) => onConfigChange({ postSpacing: parseInt(e.target.value) })}
            >
              <option value="150">150 cm</option>
              <option value="175">175 cm</option>
              <option value="200">200 cm (Recomendado)</option>
              <option value="250">250 cm</option>
            </select>
          </div>
        </div>
      </section>

      {/* 3. Material */}
      <section className={styles.section}>
        <h3>3. Material</h3>
        <div className={styles.materialGrid}>
          {Object.entries(MATERIALS).map(([key, material]) => (
            <label
              key={key}
              className={`${styles.materialOption} ${config.material === key ? styles.selected : ""}`}
            >
              <input
                type="radio"
                name="material"
                value={key}
                checked={config.material === key}
                onChange={() => onConfigChange({ material: key as FenceMaterial })}
              />
              <div
                className={styles.colorSwatch}
                style={{ backgroundColor: material.color }}
              ></div>
              <span>{material.name}</span>
            </label>
          ))}
        </div>
      </section>

      {/* 4. Acabado */}
      <section className={styles.section}>
        <h3>4. Acabado</h3>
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

      {/* 5. Cimentación */}
      <section className={styles.section}>
        <h3>5. Cimentación</h3>
        <div className={styles.foundationGrid}>
          {FOUNDATIONS.map((foundation) => (
            <label key={foundation} className={styles.foundationOption}>
              <input
                type="radio"
                name="foundation"
                value={foundation}
                checked={config.foundation === foundation}
                onChange={() => onConfigChange({ foundation })}
              />
              <span>{foundation}</span>
            </label>
          ))}
        </div>
      </section>

      {/* 6. Notas */}
      <section className={styles.section}>
        <h3>6. Notas adicionales</h3>
        <textarea
          className={styles.textarea}
          placeholder="Describe requisitos especiales, terreno, desniveles, restricciones..."
          value={config.note || ""}
          onChange={(e) => onConfigChange({ note: e.target.value })}
          rows={3}
        />
      </section>
    </form>
  );
}
