import React, { useState } from 'react';
import type { Recipe, PricingStrategy } from '../../models/types';
import { useCalculation } from '../../hooks/useCalculation';
import { useStore } from '../../store/useStore';
import { Card } from '../common/Card';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { TrendingUp, DollarSign, Package } from 'lucide-react';

interface RecipeCalculatorProps {
  recipe: Recipe;
  onClose: () => void;
}

export const RecipeCalculator: React.FC<RecipeCalculatorProps> = ({ recipe }) => {
  const { settings } = useStore();
  const { calculation, calculateSellingPrice, profitMargin } = useCalculation(recipe);
  const [pricingStrategy, setPricingStrategy] = useState<PricingStrategy>({
    type: 'percentage',
    value: settings.defaultMargin,
    includeVAT: true,
    vatRate: settings.vatRate,
  });

  const sellingPrice = calculateSellingPrice(pricingStrategy);

  if (!calculation) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Nelze vypočítat náklady. Zkontrolujte prosím, zda jsou všechny suroviny správně nakonfigurovány.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <Card padding="md" className="transform hover:scale-105 transition-transform duration-300">
          <div className="text-center">
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-blue-500/25">
              <Package className="text-white" size={28} />
            </div>
            <p className="text-sm font-medium text-gray-500 mb-1">Celkové náklady</p>
            <p className="text-xl sm:text-2xl lg:text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
              {settings.currency} {calculation.totalCost.toFixed(2)}
            </p>
          </div>
        </Card>

        <Card padding="md" className="transform hover:scale-105 transition-transform duration-300">
          <div className="text-center">
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-emerald-500/25">
              <DollarSign className="text-white" size={28} />
            </div>
            <p className="text-sm font-medium text-gray-500 mb-1">Náklady na porci</p>
            <p className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-emerald-700 bg-clip-text text-transparent">
              {settings.currency} {calculation.costPerServing.toFixed(2)}
            </p>
          </div>
        </Card>

        <Card padding="md" className="transform hover:scale-105 transition-transform duration-300">
          <div className="text-center">
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-purple-400 to-purple-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-purple-500/25">
              <TrendingUp className="text-white" size={28} />
            </div>
            <p className="text-sm font-medium text-gray-500 mb-1">Zisková marže</p>
            <p className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-purple-700 bg-clip-text text-transparent">
              {profitMargin.toFixed(1)}%
            </p>
          </div>
        </Card>
      </div>

      <Card>
        <h3 className="font-medium text-gray-900 mb-4">Rozpís surovin</h3>
        <div className="space-y-2">
          {calculation.ingredientCosts.map((item) => (
            <div key={item.ingredientId} className="flex justify-between py-2 border-b border-gray-100 last:border-0">
              <div>
                <span className="text-sm font-medium text-gray-700">{item.name}</span>
                <span className="text-xs text-gray-500 ml-2">
                  {item.amount} {item.unit}
                </span>
              </div>
              <span className="text-sm font-medium text-gray-900">
                {settings.currency} {item.cost.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="font-medium text-gray-900 mb-4">Cenová strategie</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Typ strategie"
            value={pricingStrategy.type}
            onChange={(e) => setPricingStrategy({ ...pricingStrategy, type: e.target.value as 'fixed' | 'percentage' | 'multiplier' })}
            options={[
              { value: 'fixed', label: 'Pevná částka' },
              { value: 'percentage', label: 'Procentuální přirážka' },
              { value: 'multiplier', label: 'Násobek' },
            ]}
          />

          <Input
            label={
              pricingStrategy.type === 'fixed'
                ? 'Částka'
                : pricingStrategy.type === 'percentage'
                ? 'Přirážka %'
                : 'Násobek'
            }
            type="number"
            step="0.01"
            value={pricingStrategy.value}
            onChange={(e) => setPricingStrategy({ ...pricingStrategy, value: parseFloat(e.target.value) })}
          />
        </div>

        <div className="mt-4 flex items-center gap-4">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={pricingStrategy.includeVAT}
              onChange={(e) => setPricingStrategy({ ...pricingStrategy, includeVAT: e.target.checked })}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Včetně DPH</span>
          </label>

          {pricingStrategy.includeVAT && (
            <Input
              label="Sazba DPH %"
              type="number"
              step="0.01"
              value={pricingStrategy.vatRate}
              onChange={(e) => setPricingStrategy({ ...pricingStrategy, vatRate: parseFloat(e.target.value) })}
              className="w-32"
            />
          )}
        </div>

        <div className="mt-8 p-8 bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 rounded-2xl border border-emerald-200/50 shadow-lg">
          <div className="text-center">
            <div className="mx-auto w-20 h-20 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/25">
              <DollarSign className="text-white" size={36} />
            </div>
            <p className="text-lg font-semibold text-gray-700 mb-2">Doporučená prodejní cena</p>
            <p className="text-5xl font-bold bg-gradient-to-r from-emerald-600 via-teal-600 to-green-600 bg-clip-text text-transparent mb-4">
              {settings.currency} {sellingPrice.toFixed(2)}
            </p>
            <div className="inline-flex items-center px-4 py-2 bg-white/80 rounded-xl shadow-sm">
              <p className="text-sm text-gray-600">
                Na porci: <span className="font-bold text-emerald-600">{settings.currency} {(sellingPrice / recipe.servings).toFixed(2)}</span>
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};