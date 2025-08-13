import { useMemo } from 'react';
import { useStore } from '../store/useStore';
import { Calculator } from '../services/calculations/calculator';
import type { Recipe, PricingStrategy } from '../models/types';

export const useCalculation = (recipe: Recipe | null) => {
  const { ingredients, settings } = useStore();
  
  const calculation = useMemo(() => {
    if (!recipe || recipe.ingredients.length === 0) {
      return null;
    }
    
    try {
      return Calculator.calculateRecipeCost(recipe, ingredients);
    } catch (error) {
      console.error('Calculation error:', error);
      return null;
    }
  }, [recipe, ingredients]);
  
  const calculateSellingPrice = (strategy?: PricingStrategy) => {
    if (!calculation) return 0;
    
    const defaultStrategy: PricingStrategy = {
      type: 'percentage',
      value: settings.defaultMargin,
      includeVAT: true,
      vatRate: settings.vatRate,
    };
    
    return Calculator.calculateSellingPrice(
      calculation.totalCost,
      strategy || defaultStrategy
    );
  };
  
  const profitMargin = useMemo(() => {
    if (!calculation) return 0;
    const sellingPrice = calculateSellingPrice();
    return Calculator.calculateProfitMargin(calculation.totalCost, sellingPrice);
  }, [calculation, settings, calculateSellingPrice]);
  
  return {
    calculation,
    calculateSellingPrice,
    profitMargin,
  };
};