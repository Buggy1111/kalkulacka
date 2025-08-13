import React, { useState } from 'react';
import { useStore } from '../../store/useStore';
import { Card } from '../common/Card';
import { Select } from '../common/Select';
import { RecipeCalculator } from './RecipeCalculator';
import { Calculator, BookOpen } from 'lucide-react';

export const QuickCalculator: React.FC = () => {
  const { recipes } = useStore();
  const [selectedRecipeId, setSelectedRecipeId] = useState('');
  
  const selectedRecipe = recipes.find(r => r.id === selectedRecipeId) || null;

  return (
    <div className="space-y-8">
      <div className="text-center px-4">
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent mb-3">
          Rychlá kalkulačka
        </h2>
        <p className="text-gray-600 text-sm sm:text-base lg:text-lg px-4">Vyberte recept a spočítejte náklady na vaše pečení</p>
      </div>

      <Card className="w-full max-w-2xl mx-auto">
        <div className="space-y-6">
          <div className="text-center">
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-purple-100 to-blue-100 rounded-2xl flex items-center justify-center mb-4">
              <Calculator className="text-purple-600" size={32} />
            </div>
          </div>
          
          <Select
            label="Vyberte recept"
            value={selectedRecipeId}
            onChange={(e) => setSelectedRecipeId(e.target.value)}
            options={[
              { value: '', label: 'Zvolte recept...' },
              ...recipes.map((recipe) => ({
                value: recipe.id,
                label: recipe.name,
              })),
            ]}
          />

          {recipes.length === 0 && (
            <div className="text-center py-12">
              <div className="mx-auto w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mb-6">
                <BookOpen className="text-gray-400" size={36} />
              </div>
              <p className="text-gray-500 mb-6 text-lg">
                Nejsou k dispozici žádné recepty
              </p>
              <p className="text-gray-400 text-sm">
                Prosím nejdříve vytvořte recept pro použití kalkulačky
              </p>
            </div>
          )}
        </div>
      </Card>

      {selectedRecipe && (
        <div className="animate-in slide-in-from-bottom duration-500">
          <RecipeCalculator recipe={selectedRecipe} onClose={() => setSelectedRecipeId('')} />
        </div>
      )}
    </div>
  );
};