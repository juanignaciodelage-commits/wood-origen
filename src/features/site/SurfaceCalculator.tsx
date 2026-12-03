"use client";

import { useState } from "react";

export interface SurfaceCalculatorProps {
  pricePerM2?: string;
  unit?: string;
}

export function SurfaceCalculator({ pricePerM2, unit = "m2" }: SurfaceCalculatorProps) {
  const [surface, setSurface] = useState<number>(0);
  const [wastePercent, setWastePercent] = useState<number>(10);

  const totalSurface = surface * (1 + wastePercent / 100);
  const totalPrice = pricePerM2 && !isNaN(parseFloat(pricePerM2))
    ? (totalSurface * parseFloat(pricePerM2)).toFixed(2)
    : null;

  return (
    <div className="bg-blue-50 p-6 rounded-lg border border-blue-200 space-y-4">
      <h3 className="font-semibold">Calculadora de materiales</h3>

      <div>
        <label className="block text-sm font-medium text-neutral-700 mb-2">
          Superficie a cubrir (m²)
        </label>
        <input
          type="number"
          value={surface || ""}
          onChange={(e) => setSurface(parseFloat(e.target.value) || 0)}
          placeholder="20"
          step="0.5"
          className="w-full px-4 py-2 border border-neutral-300 rounded text-lg font-semibold"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-neutral-700 mb-2">
          Porcentaje adicional por cortes y ajustes (%)
        </label>
        <input
          type="number"
          value={wastePercent}
          onChange={(e) => setWastePercent(parseFloat(e.target.value) || 0)}
          min="0"
          max="50"
          step="1"
          className="w-full px-4 py-2 border border-neutral-300 rounded"
        />
      </div>

      {surface > 0 && (
        <div className="bg-white p-4 rounded space-y-2 border border-blue-200">
          <div className="flex justify-between text-sm">
            <span className="text-neutral-600">Superficie base:</span>
            <span className="font-medium">{surface.toFixed(2)} m²</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-neutral-600">Ajuste ({wastePercent}%):</span>
            <span className="font-medium">+{(totalSurface - surface).toFixed(2)} m²</span>
          </div>
          <div className="border-t border-blue-100 pt-2 flex justify-between font-semibold">
            <span>Total a comprar:</span>
            <span className="text-blue-600">{totalSurface.toFixed(2)} m²</span>
          </div>

          {totalPrice && (
            <div className="bg-green-50 p-3 rounded border border-green-200 mt-3">
              <p className="text-xs text-neutral-600 mb-1">Presupuesto estimado (sin IVA)</p>
              <p className="text-2xl font-bold text-green-700">
                ${totalPrice} <span className="text-sm text-neutral-600">aprox.</span>
              </p>
            </div>
          )}
        </div>
      )}

      <p className="text-xs text-neutral-500">
        * Los precios son indicativos. El presupuesto final dependerá de las características exactas y la instalación.
      </p>
    </div>
  );
}
