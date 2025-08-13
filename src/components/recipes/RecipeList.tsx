import React, { useState } from 'react';
import { useStore } from '../../store/useStore';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { RecipeForm } from './RecipeForm';
import { RecipeCalculator } from '../calculator/RecipeCalculator';
import { Pencil, Trash2, Plus, Calculator, Clock, Users, Download } from 'lucide-react';
import type { Recipe } from '../../models/types';
import { exportRecipeToPDF } from '../../utils/pdfExport';

export const RecipeList: React.FC = () => {
  const { recipes, deleteRecipe, ingredients } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | undefined>(undefined);
  const [calculatingRecipe, setCalculatingRecipe] = useState<Recipe | null>(null);

  const handleEdit = (recipe: Recipe) => {
    setEditingRecipe(recipe);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingRecipe(undefined);
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setEditingRecipe(undefined);
  };

  const handleCalculate = (recipe: Recipe) => {
    setCalculatingRecipe(recipe);
  };

  const handleExportPDF = (recipe: Recipe) => {
    exportRecipeToPDF(recipe, ingredients);
  };

  return (
    <>
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 sm:gap-0">
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 text-center sm:text-left">Recepty</h2>
          <Button onClick={handleAdd} size="sm" className="w-full sm:w-auto">
            <Plus size={16} className="mr-2" />
            <span className="sm:hidden">Přidat</span>
            <span className="hidden sm:inline">Přidat recept</span>
          </Button>
        </div>

        {recipes.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">Zatím nebyly vytvořeny žádné recepty</p>
              <Button onClick={handleAdd}>Vytvořit první recept</Button>
            </div>
          </Card>
        ) : (
          <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {recipes.map((recipe) => (
              <Card key={recipe.id} padding="sm">
                <div className="space-y-3">
                  {recipe.imageUrl && (
                    <div className="w-full h-32 rounded-lg overflow-hidden bg-gray-100">
                      <img
                        src={recipe.imageUrl}
                        alt={recipe.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                  <div>
                    <h3 className="font-medium text-gray-900">{recipe.name}</h3>
                    {recipe.description && (
                      <p className="text-sm text-gray-500 mt-1">{recipe.description}</p>
                    )}
                    {recipe.notes && (
                      <p className="text-xs text-purple-600 mt-1 italic">💡 {recipe.notes.slice(0, 40)}{recipe.notes.length > 40 ? '...' : ''}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <Users size={14} />
                      <span>{recipe.servings} porcí</span>
                    </div>
                    {recipe.bakingTime && recipe.bakingTime > 0 && (
                      <div className="flex items-center gap-1">
                        <Clock size={14} />
                        <span>{recipe.bakingTime} min</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t flex justify-between items-center">
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleCalculate(recipe)}
                        className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Vypočítat náklady"
                      >
                        <Calculator size={16} className="text-blue-600" />
                      </button>
                      <button
                        onClick={() => handleExportPDF(recipe)}
                        className="p-1.5 hover:bg-green-50 rounded-lg transition-colors"
                        title="Export do PDF"
                      >
                        <Download size={16} className="text-green-600" />
                      </button>
                      <button
                        onClick={() => handleEdit(recipe)}
                        className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Upravit recept"
                      >
                        <Pencil size={16} className="text-gray-600" />
                      </button>
                      <button
                        onClick={() => deleteRecipe(recipe.id)}
                        className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                        title="Smazat recept"
                      >
                        <Trash2 size={16} className="text-red-600" />
                      </button>
                    </div>
                    <span className="text-xs text-gray-400">
                      {recipe.ingredients.length} surovin
                    </span>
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
        title={editingRecipe ? 'Upravit recept' : 'Vytvořit nový recept'}
        size="lg"
      >
        <RecipeForm recipe={editingRecipe} onClose={handleClose} />
      </Modal>

      <Modal
        isOpen={!!calculatingRecipe}
        onClose={() => setCalculatingRecipe(null)}
        title="Kalkulačka receptu"
        size="lg"
      >
        {calculatingRecipe && (
          <RecipeCalculator
            recipe={calculatingRecipe}
            onClose={() => setCalculatingRecipe(null)}
          />
        )}
      </Modal>
    </>
  );
};