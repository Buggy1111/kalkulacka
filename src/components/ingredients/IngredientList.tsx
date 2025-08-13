import React, { useState } from 'react';
import { useStore } from '../../store/useStore';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { IngredientForm } from './IngredientForm';
import { Pencil, Trash2, Plus } from 'lucide-react';
import type { Ingredient } from '../../models/types';

export const IngredientList: React.FC = () => {
  const { ingredients, deleteIngredient, settings } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIngredient, setEditingIngredient] = useState<Ingredient | undefined>(undefined);

  const handleEdit = (ingredient: Ingredient) => {
    setEditingIngredient(ingredient);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingIngredient(undefined);
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setEditingIngredient(undefined);
  };

  return (
    <>
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 sm:gap-0">
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 text-center sm:text-left">Suroviny</h2>
          <Button onClick={handleAdd} size="sm" className="w-full sm:w-auto">
            <Plus size={16} className="mr-2" />
            <span className="sm:hidden">Přidat</span>
            <span className="hidden sm:inline">Přidat surovinu</span>
          </Button>
        </div>

        {ingredients.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">Zatím nebyly přidány žádné suroviny</p>
              <Button onClick={handleAdd}>Přidat první surovinu</Button>
            </div>
          </Card>
        ) : (
          <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {ingredients.map((ingredient) => (
              <Card key={ingredient.id} padding="sm">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{ingredient.name}</h3>
                    <p className="text-sm text-gray-500 mt-1">
                      {settings.currency} {ingredient.pricePerUnit.toFixed(2)} / {ingredient.unit}
                    </p>
                    {ingredient.category && (
                      <span className="inline-block px-2 py-1 mt-2 text-xs font-medium bg-gray-100 text-gray-700 rounded-md">
                        {ingredient.category}
                      </span>
                    )}
                    {ingredient.supplier && (
                      <p className="text-xs text-gray-400 mt-2">Dodavatel: {ingredient.supplier}</p>
                    )}
                  </div>
                  
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleEdit(ingredient)}
                      className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <Pencil size={16} className="text-gray-600" />
                    </button>
                    <button
                      onClick={() => deleteIngredient(ingredient.id)}
                      className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={16} className="text-red-600" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={handleClose}
        title={editingIngredient ? 'Upravit surovinu' : 'Přidat novou surovinu'}
        size="lg"
      >
        <IngredientForm ingredient={editingIngredient} onClose={handleClose} />
      </Modal>
    </>
  );
};