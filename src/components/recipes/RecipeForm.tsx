import React, { useState } from 'react';
import { useStore } from '../../store/useStore';
import type { Recipe, RecipeIngredient, Unit } from '../../models/types';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { Plus, Trash2, Package, Camera, StickyNote } from 'lucide-react';

interface RecipeFormProps {
  recipe?: Recipe;
  onClose: () => void;
}

export const RecipeForm: React.FC<RecipeFormProps> = ({ recipe, onClose }) => {
  const { ingredients, addRecipe, updateRecipe } = useStore();
  const [formData, setFormData] = useState({
    name: recipe?.name || '',
    description: recipe?.description || '',
    servings: recipe?.servings || 1,
    preparationTime: recipe?.preparationTime || 0,
    bakingTime: recipe?.bakingTime || 0,
    bakingTemperature: recipe?.bakingTemperature || 0,
    ingredients: recipe?.ingredients || [] as RecipeIngredient[],
    imageUrl: recipe?.imageUrl || '',
    notes: recipe?.notes || '',
  });

  const [newIngredient, setNewIngredient] = useState({
    ingredientId: '',
    amount: 0,
    unit: 'g' as Unit,
  });

  const units: { value: Unit; label: string }[] = [
    { value: 'g', label: 'g' },
    { value: 'kg', label: 'kg' },
    { value: 'ml', label: 'ml' },
    { value: 'l', label: 'l' },
    { value: 'pcs', label: 'pcs' },
    { value: 'tsp', label: 'tsp' },
    { value: 'tbsp', label: 'tbsp' },
    { value: 'cup', label: 'cup' },
  ];

  const handleAddIngredient = () => {
    if (newIngredient.ingredientId && newIngredient.amount > 0) {
      setFormData({
        ...formData,
        ingredients: [...formData.ingredients, { ...newIngredient }],
      });
      setNewIngredient({ ingredientId: '', amount: 0, unit: 'g' });
    }
  };

  const handleRemoveIngredient = (index: number) => {
    setFormData({
      ...formData,
      ingredients: formData.ingredients.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const recipeData: Recipe = {
      ...formData,
      id: recipe?.id || Date.now().toString(),
      createdAt: recipe?.createdAt || new Date(),
      updatedAt: new Date(),
    };
    
    if (recipe) {
      updateRecipe(recipe.id, recipeData);
    } else {
      addRecipe(recipeData);
    }
    
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="space-y-6">
        <Input
          label="Název receptu"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
          placeholder="např. Čokoládové sušenky"
        />

        <Input
          label="Popis"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Stručný popis receptu"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <Input
            label="Počet porcí"
            type="number"
            min="1"
            value={formData.servings}
            onChange={(e) => setFormData({ ...formData, servings: parseInt(e.target.value) })}
            required
          />
          
          <Input
            label="Čas přípravy (min)"
            type="number"
            min="0"
            value={formData.preparationTime}
            onChange={(e) => setFormData({ ...formData, preparationTime: parseInt(e.target.value) })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <Input
            label="Čas pečení (min)"
            type="number"
            min="0"
            value={formData.bakingTime}
            onChange={(e) => setFormData({ ...formData, bakingTime: parseInt(e.target.value) })}
          />
          
          <Input
            label="Teplota (°C)"
            type="number"
            min="0"
            value={formData.bakingTemperature}
            onChange={(e) => setFormData({ ...formData, bakingTemperature: parseInt(e.target.value) })}
          />
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2 text-purple-600">
            <Camera size={20} />
            <label className="text-sm font-medium">Fotka hotového receptu</label>
          </div>
          
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-purple-400 transition-colors">
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = (event) => {
                    const result = event.target?.result as string;
                    setFormData({ ...formData, imageUrl: result });
                  };
                  reader.readAsDataURL(file);
                }
              }}
              className="hidden"
              id="photo-upload"
            />
            <label htmlFor="photo-upload" className="cursor-pointer">
              <div className="flex flex-col items-center gap-2">
                <Camera size={32} className="text-gray-400" />
                <span className="text-sm text-gray-600">Klikněte pro vyfocení</span>
                <span className="text-xs text-gray-400">nebo vyberte ze galerie</span>
              </div>
            </label>
          </div>
          
          {formData.imageUrl && (
            <div className="relative w-full h-48 rounded-lg overflow-hidden bg-gray-100">
              <img
                src={formData.imageUrl}
                alt="Náhled receptu"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setFormData({ ...formData, imageUrl: '' })}
                className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-colors"
                title="Odstranit fotku"
              >
                <Trash2 size={14} />
              </button>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2 text-purple-600">
            <StickyNote size={20} />
            <label className="text-sm font-medium">Poznámky</label>
          </div>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Tipy, triky, co se osvědčilo..."
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
            rows={4}
          />
        </div>
      </div>

      <div className="border-t border-gray-100 pt-8">
        <h3 className="text-xl font-semibold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-6 flex items-center gap-2">
          <Package size={24} className="text-purple-600" />
          Suroviny
        </h3>
        
        <Card padding="sm" className="mb-4">
          <div className="flex flex-col sm:grid sm:grid-cols-12 gap-2">
            <div className="sm:col-span-5">
              <Select
                value={newIngredient.ingredientId}
                onChange={(e) => setNewIngredient({ ...newIngredient, ingredientId: e.target.value })}
                options={[
                  { value: '', label: 'Vyberte surovinu' },
                  ...ingredients.map((ing) => ({
                    value: ing.id,
                    label: ing.name,
                  })),
                ]}
              />
            </div>
            
            <div className="sm:col-span-3">
              <Input
                type="number"
                step="0.01"
                placeholder="Množství"
                value={newIngredient.amount || ''}
                onChange={(e) => setNewIngredient({ ...newIngredient, amount: parseFloat(e.target.value) })}
              />
            </div>
            
            <div className="sm:col-span-3">
              <Select
                value={newIngredient.unit}
                onChange={(e) => setNewIngredient({ ...newIngredient, unit: e.target.value as Unit })}
                options={units}
              />
            </div>
            
            <div className="sm:col-span-1">
              <Button
                type="button"
                onClick={handleAddIngredient}
                size="sm"
                className="w-full"
              >
                <Plus size={16} />
              </Button>
            </div>
          </div>
        </Card>

        {formData.ingredients.length > 0 && (
          <div className="space-y-2">
            {formData.ingredients.map((ing, index) => {
              const ingredient = ingredients.find((i) => i.id === ing.ingredientId);
              return (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm">
                    {ingredient?.name} - {ing.amount} {ing.unit}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveIngredient(index)}
                    className="p-1 hover:bg-red-100 rounded transition-colors"
                  >
                    <Trash2 size={16} className="text-red-600" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-end pt-6 sm:pt-8 border-t border-gray-100">
        <Button type="button" variant="secondary" onClick={onClose} size="lg">
          Zrušit
        </Button>
        <Button type="submit" size="lg">
          {recipe ? 'Upravit' : 'Vytvořit'} recept
        </Button>
      </div>
    </form>
  );
};