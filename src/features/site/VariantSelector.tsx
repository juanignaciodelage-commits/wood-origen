"use client";

import { useState } from "react";
import type { PublicVariant } from "@/core/application/public/dto";

export interface VariantSelectorProps {
  variants: PublicVariant[];
  onSelect: (variant: PublicVariant) => void;
}

export function VariantSelector({ variants, onSelect }: VariantSelectorProps) {
  const [selectedVariant, setSelectedVariant] = useState<PublicVariant | null>(null);
  const [selectedLength, setSelectedLength] = useState<string | null>(null);

  const handleVariantSelect = (variant: PublicVariant) => {
    setSelectedVariant(variant);
    setSelectedLength(variant.lengths?.[0] ?? null);
    onSelect(variant);
  };

  const colors = [...new Set(variants.map((v) => v.name))];

  return (
    <div className="space-y-6">
      {/* Color/Acabado selector */}
      <div>
        <label className="block text-sm font-semibold mb-3">Acabado</label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {colors.map((color) => {
            const variant = variants.find((v) => v.name === color);
            if (!variant) return null;
            return (
              <button
                key={color}
                onClick={() => handleVariantSelect(variant)}
                className={`p-3 rounded-lg border-2 transition-all ${
                  selectedVariant?.name === color
                    ? "border-blue-600 bg-blue-50"
                    : "border-neutral-300 hover:border-neutral-500"
                }`}
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-6 h-6 rounded"
                    style={{ backgroundColor: variant.colorHex }}
                  />
                  <span className="text-sm font-medium">{color}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Largo/Length selector */}
      {selectedVariant && selectedVariant.lengths && selectedVariant.lengths.length > 0 && (
        <div>
          <label className="block text-sm font-semibold mb-3">Largo</label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {selectedVariant.lengths.map((length) => (
              <button
                key={length}
                onClick={() => setSelectedLength(length)}
                className={`p-3 rounded-lg border-2 transition-all text-center ${
                  selectedLength === length
                    ? "border-blue-600 bg-blue-50"
                    : "border-neutral-300 hover:border-neutral-500"
                }`}
              >
                <span className="font-medium">{length}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Atributos */}
      {selectedVariant && selectedVariant.attributes && selectedVariant.attributes.length > 0 && (
        <div className="bg-neutral-50 p-4 rounded-lg space-y-2">
          <p className="font-semibold text-sm mb-3">Características</p>
          {selectedVariant.attributes.map((attr, idx) => (
            <div key={idx} className="flex justify-between text-sm">
              <span className="text-neutral-600">{attr.label}</span>
              <span className="font-medium">{attr.value}</span>
            </div>
          ))}
        </div>
      )}

      {/* Precio */}
      {selectedVariant && selectedVariant.price && (
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          {selectedVariant.price.kind === "exact" && (
            <div>
              <p className="text-xs text-neutral-600">Precio</p>
              <p className="text-2xl font-bold">
                ${selectedVariant.price.amount}
                <span className="text-sm text-neutral-600 ml-1">/{selectedVariant.price.unit}</span>
              </p>
            </div>
          )}
          {selectedVariant.price.kind === "from" && (
            <div>
              <p className="text-xs text-neutral-600">Desde</p>
              <p className="text-2xl font-bold">
                ${selectedVariant.price.amount}
                <span className="text-sm text-neutral-600 ml-1">/{selectedVariant.price.unit}</span>
              </p>
            </div>
          )}
          {selectedVariant.price.kind === "on_request" && (
            <p className="text-sm text-neutral-700">Consultar precio</p>
          )}
        </div>
      )}
    </div>
  );
}
