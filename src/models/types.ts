export type Unit = 'g' | 'kg' | 'ml' | 'l' | 'pcs' | 'tsp' | 'tbsp' | 'cup';

export interface Ingredient {
  id: string;
  name: string;
  pricePerUnit: number;
  unit: Unit;
  supplier?: string;
  category?: string;
  lastUpdated?: Date;
}

export interface RecipeIngredient {
  ingredientId: string;
  amount: number;
  unit: Unit;
}

export interface Recipe {
  id: string;
  name: string;
  description?: string;
  ingredients: RecipeIngredient[];
  servings: number;
  preparationTime?: number;
  bakingTime?: number;
  bakingTemperature?: number;
  instructions?: string[];
  tags?: string[];
  imageUrl?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CalculationResult {
  totalCost: number;
  costPerServing: number;
  ingredientCosts: {
    ingredientId: string;
    name: string;
    amount: number;
    unit: Unit;
    cost: number;
  }[];
  suggestedPrice?: number;
  profitMargin?: number;
}

export interface PricingStrategy {
  type: 'fixed' | 'percentage' | 'multiplier';
  value: number;
  includeVAT: boolean;
  vatRate?: number;
}

export interface Settings {
  currency: string;
  defaultMargin: number;
  vatRate: number;
  roundingPrecision: number;
}