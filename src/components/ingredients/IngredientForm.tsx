import React, { useState } from 'react';
import { useStore } from '../../store/useStore';
import type { Ingredient, Unit } from '../../models/types';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';

interface IngredientFormProps {
  ingredient?: Ingredient;
  onClose: () => void;
}

export const IngredientForm: React.FC<IngredientFormProps> = ({ ingredient, onClose }) => {
  const { addIngredient, updateIngredient } = useStore();
  const [formData, setFormData] = useState({
    name: ingredient?.name || '',
    pricePerUnit: ingredient?.pricePerUnit || 0,
    unit: ingredient?.unit || 'g' as Unit,
    supplier: ingredient?.supplier || '',
    category: ingredient?.category || '',
  });


  const units: { value: Unit; label: string; baseLabel?: string }[] = [
    { value: 'kg', label: 'Kilogram (kg)', baseLabel: 'Cena za kg' },
    { value: 'l', label: 'Litr (l)', baseLabel: 'Cena za litr' },
    { value: 'pcs', label: 'Kusy (ks)', baseLabel: 'Cena za kus' },
    { value: 'tsp', label: 'Čajová lžička (člž)', baseLabel: 'Cena za člž' },
    { value: 'tbsp', label: 'Polévková lžička (plž)', baseLabel: 'Cena za plž' },
    { value: 'cup', label: 'Hrnek', baseLabel: 'Cena za hrnek' },
  ];

  const selectedUnit = units.find(u => u.value === formData.unit);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (ingredient) {
      updateIngredient(ingredient.id, formData);
    } else {
      addIngredient({
        ...formData,
        id: Date.now().toString(),
        lastUpdated: new Date(),
      });
    }
    
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-6">
        <Input
          label="Název"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
          placeholder="např. Mouka"
        />
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <Input
            label={selectedUnit?.baseLabel || "Cena za jednotku"}
            type="number"
            step="0.01"
            value={formData.pricePerUnit}
            onChange={(e) => setFormData({ ...formData, pricePerUnit: parseFloat(e.target.value) })}
            required
            placeholder="0.00"
          />
          
          <Select
            label="Jednotka"
            value={formData.unit}
            onChange={(e) => setFormData({ ...formData, unit: e.target.value as Unit })}
            options={units}
          />
        </div>
        
        <Input
          label="Dodavatel (nepovinné)"
          value={formData.supplier}
          onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
          placeholder="např. Lokální trh"
        />
        
        <Input
          label="Kategorie (nepovinné)"
          value={formData.category}
          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          placeholder="např. Suché zboží"
        />
      </div>
      
      <div className="flex flex-col sm:flex-row gap-3 justify-end pt-6 border-t border-gray-100">
        <Button type="button" variant="secondary" onClick={onClose} size="lg">
          Zrušit
        </Button>
        <Button type="submit" size="lg">
          {ingredient ? 'Upravit' : 'Přidat'} surovinu
        </Button>
      </div>
    </form>
  );
};