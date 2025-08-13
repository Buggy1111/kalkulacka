import type { Ingredient, Recipe, CalculationResult, PricingStrategy } from '../../models/types';
import { UnitConverter } from '../conversions/unitConverter';

export class Calculator {
  static calculateRecipeCost(
    recipe: Recipe,
    ingredients: Ingredient[]
  ): CalculationResult {
    const ingredientCosts = recipe.ingredients.map((recipeIng) => {
      const ingredient = ingredients.find((ing) => ing.id === recipeIng.ingredientId);
      
      if (!ingredient) {
        throw new Error(`Ingredient with id ${recipeIng.ingredientId} not found`);
      }
      
      let cost = 0;
      
      if (UnitConverter.canConvert(recipeIng.unit, ingredient.unit)) {
        const convertedAmount = UnitConverter.convert(
          recipeIng.amount,
          recipeIng.unit,
          ingredient.unit
        );
        cost = convertedAmount * ingredient.pricePerUnit;
      } else {
        throw new Error(
          `Cannot convert ${recipeIng.unit} to ${ingredient.unit} for ${ingredient.name}`
        );
      }
      
      return {
        ingredientId: ingredient.id,
        name: ingredient.name,
        amount: recipeIng.amount,
        unit: recipeIng.unit,
        cost: Math.round(cost * 100) / 100,
      };
    });
    
    const totalCost = ingredientCosts.reduce((sum, ing) => sum + ing.cost, 0);
    const costPerServing = totalCost / (recipe.servings || 1);
    
    return {
      totalCost: Math.round(totalCost * 100) / 100,
      costPerServing: Math.round(costPerServing * 100) / 100,
      ingredientCosts,
    };
  }
  
  static calculateSellingPrice(
    cost: number,
    strategy: PricingStrategy
  ): number {
    let price = cost;
    
    switch (strategy.type) {
      case 'fixed':
        price = cost + strategy.value;
        break;
      case 'percentage':
        price = cost * (1 + strategy.value / 100);
        break;
      case 'multiplier':
        price = cost * strategy.value;
        break;
    }
    
    if (strategy.includeVAT && strategy.vatRate) {
      price = price * (1 + strategy.vatRate / 100);
    }
    
    return Math.round(price * 100) / 100;
  }
  
  static calculateProfitMargin(cost: number, sellingPrice: number): number {
    if (sellingPrice === 0) return 0;
    const margin = ((sellingPrice - cost) / sellingPrice) * 100;
    return Math.round(margin * 100) / 100;
  }
  
  static calculateMarkup(cost: number, sellingPrice: number): number {
    if (cost === 0) return 0;
    const markup = ((sellingPrice - cost) / cost) * 100;
    return Math.round(markup * 100) / 100;
  }
}