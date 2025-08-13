import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Ingredient, Recipe, Settings } from '../models/types';

interface AppState {
  ingredients: Ingredient[];
  recipes: Recipe[];
  settings: Settings;
  
  addIngredient: (ingredient: Ingredient) => void;
  updateIngredient: (id: string, ingredient: Partial<Ingredient>) => void;
  deleteIngredient: (id: string) => void;
  
  addRecipe: (recipe: Recipe) => void;
  updateRecipe: (id: string, recipe: Partial<Recipe>) => void;
  deleteRecipe: (id: string) => void;
  
  updateSettings: (settings: Partial<Settings>) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      ingredients: [
        {
          id: '1',
          name: 'Mouka hladká',
          pricePerUnit: 25,
          unit: 'kg' as const,
          category: 'Suché zboží',
          lastUpdated: new Date(),
        },
        {
          id: '2', 
          name: 'Cukr krupice',
          pricePerUnit: 30,
          unit: 'kg' as const,
          category: 'Suché zboží',
          lastUpdated: new Date(),
        },
      ],
      recipes: [],
      settings: {
        currency: 'CZK',
        defaultMargin: 50,
        vatRate: 21,
        roundingPrecision: 2,
      },
      
      addIngredient: (ingredient) =>
        set((state) => ({
          ingredients: [...state.ingredients, ingredient],
        })),
        
      updateIngredient: (id, ingredient) =>
        set((state) => ({
          ingredients: state.ingredients.map((ing) =>
            ing.id === id ? { ...ing, ...ingredient, lastUpdated: new Date() } : ing
          ),
        })),
        
      deleteIngredient: (id) =>
        set((state) => ({
          ingredients: state.ingredients.filter((ing) => ing.id !== id),
          recipes: state.recipes.map((recipe) => ({
            ...recipe,
            ingredients: recipe.ingredients.filter((ing) => ing.ingredientId !== id),
          })),
        })),
        
      addRecipe: (recipe) =>
        set((state) => ({
          recipes: [...state.recipes, recipe],
        })),
        
      updateRecipe: (id, recipe) =>
        set((state) => ({
          recipes: state.recipes.map((rec) =>
            rec.id === id ? { ...rec, ...recipe, updatedAt: new Date() } : rec
          ),
        })),
        
      deleteRecipe: (id) =>
        set((state) => ({
          recipes: state.recipes.filter((rec) => rec.id !== id),
        })),
        
      updateSettings: (settings) =>
        set((state) => ({
          settings: { ...state.settings, ...settings },
        })),
    }),
    {
      name: 'bakery-calculator-storage',
    }
  )
);