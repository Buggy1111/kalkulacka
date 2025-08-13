import React, { useState } from 'react';
import { useStore } from '../../store/useStore';
import { Card } from '../common/Card';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { Save, BarChart3, Package, BookOpen, TrendingUp } from 'lucide-react';
import { exportIngredientsListToPDF } from '../../utils/pdfExport';
import type { Ingredient, Recipe } from '../../models/types';

export const SettingsPanel: React.FC = () => {
  const { settings, updateSettings, ingredients, recipes } = useStore();
  const [formData, setFormData] = useState(settings);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    updateSettings(formData);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const getStatistics = () => {
    const totalIngredients = ingredients.length;
    const totalRecipes = recipes.length;
    const averageIngredientsPerRecipe = recipes.length > 0 
      ? recipes.reduce((sum, recipe) => sum + recipe.ingredients.length, 0) / recipes.length 
      : 0;
    const mostExpensiveIngredient = ingredients.reduce((max, ing) => 
      ing.pricePerUnit > max.pricePerUnit ? ing : max, ingredients[0] || { name: '-', pricePerUnit: 0 });
    
    return {
      totalIngredients,
      totalRecipes,
      averageIngredientsPerRecipe: Math.round(averageIngredientsPerRecipe * 10) / 10,
      mostExpensiveIngredient
    };
  };

  const stats = getStatistics();

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold text-gray-900">Nastavení</h2>

      <Card>
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
          <BarChart3 size={20} className="text-purple-600" />
          Statistiky
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Package size={16} className="text-blue-600" />
              <span className="text-sm font-medium text-blue-700">Suroviny</span>
            </div>
            <div className="text-2xl font-bold text-blue-900">{stats.totalIngredients}</div>
          </div>
          
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <BookOpen size={16} className="text-green-600" />
              <span className="text-sm font-medium text-green-700">Recepty</span>
            </div>
            <div className="text-2xl font-bold text-green-900">{stats.totalRecipes}</div>
          </div>
          
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp size={16} className="text-purple-600" />
              <span className="text-sm font-medium text-purple-700">Průměr surovin</span>
            </div>
            <div className="text-2xl font-bold text-purple-900">{stats.averageIngredientsPerRecipe}</div>
            <div className="text-xs text-purple-600">na recept</div>
          </div>
          
          <div className="bg-orange-50 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Package size={16} className="text-orange-600" />
              <span className="text-sm font-medium text-orange-700">Nejdražší</span>
            </div>
            <div className="text-sm font-bold text-orange-900">{stats.mostExpensiveIngredient.name}</div>
            <div className="text-xs text-orange-600">{stats.mostExpensiveIngredient.pricePerUnit} CZK</div>
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Základní nastavení</h3>
        
        <div className="space-y-4">
          <Input
            label="Měna"
            value={formData.currency}
            onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
            placeholder="např. USD, EUR, CZK"
          />

          <Input
            label="Výchozí zisková marže (%)"
            type="number"
            step="0.1"
            value={formData.defaultMargin}
            onChange={(e) => setFormData({ ...formData, defaultMargin: parseFloat(e.target.value) })}
            helperText="Výchozí procento přirážky pro výpočet prodejních cen"
          />

          <Input
            label="Sazba DPH (%)"
            type="number"
            step="0.1"
            value={formData.vatRate}
            onChange={(e) => setFormData({ ...formData, vatRate: parseFloat(e.target.value) })}
            helperText="Sazba daně z přidané hodnoty pro vaši oblast"
          />

          <Input
            label="Přesnost zaokrouhlování"
            type="number"
            min="0"
            max="4"
            value={formData.roundingPrecision}
            onChange={(e) => setFormData({ ...formData, roundingPrecision: parseInt(e.target.value) })}
            helperText="Počet desetinných míst pro peněžní hodnoty"
          />
        </div>

        <div className="mt-6 flex items-center gap-3">
          <Button onClick={handleSave}>
            <Save size={16} className="mr-2" />
            Uložit nastavení
          </Button>
          {saved && (
            <span className="text-green-600 text-sm font-medium">Nastavení bylo úspěšně uloženo!</span>
          )}
        </div>
      </Card>

      <Card>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Správa dat</h3>
        <p className="text-sm text-gray-600 mb-4">
          Vaše data jsou automaticky ukládána v lokálním úložišti prohlížeče. 
          Zůstanou zachována i po zavření aplikace.
        </p>
        
        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            onClick={() => exportIngredientsListToPDF(ingredients)}
          >
            Export surovin PDF
          </Button>
          
          <Button
            variant="outline"
            onClick={() => {
              const data = {
                ingredients: useStore.getState().ingredients,
                recipes: useStore.getState().recipes,
                settings: useStore.getState().settings,
              };
              const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `bakery-calculator-backup-${new Date().toISOString().split('T')[0]}.json`;
              a.click();
            }}
          >
            Exportovat data
          </Button>
          
          <Button
            variant="outline"
            onClick={() => {
              const input = document.createElement('input');
              input.type = 'file';
              input.accept = '.json';
              input.onchange = (e) => {
                const file = (e.target as HTMLInputElement).files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = (event) => {
                    try {
                      const data = JSON.parse(event.target?.result as string);
                      if (data.ingredients) {
                        data.ingredients.forEach((ing: Ingredient) => useStore.getState().addIngredient(ing));
                      }
                      if (data.recipes) {
                        data.recipes.forEach((rec: Recipe) => useStore.getState().addRecipe(rec));
                      }
                      if (data.settings) {
                        useStore.getState().updateSettings(data.settings);
                      }
                      alert('Data byla úspěšně importována!');
                    } catch {
                      alert('Chyba při importu dat. Zkontrolujte prosím formát souboru.');
                    }
                  };
                  reader.readAsText(file);
                }
              };
              input.click();
            }}
          >
            Importovat data
          </Button>
        </div>
      </Card>
    </div>
  );
};