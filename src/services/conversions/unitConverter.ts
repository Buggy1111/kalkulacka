import type { Unit } from '../../models/types';

const conversionRates: Record<string, number> = {
  'g_kg': 0.001,
  'kg_g': 1000,
  'ml_l': 0.001,
  'l_ml': 1000,
  'tsp_ml': 5,
  'ml_tsp': 0.2,
  'tbsp_ml': 15,
  'ml_tbsp': 0.0667,
  'cup_ml': 250,
  'ml_cup': 0.004,
  'tsp_tbsp': 0.333,
  'tbsp_tsp': 3,
  'tbsp_cup': 0.0625,
  'cup_tbsp': 16,
  'tsp_cup': 0.0208,
  'cup_tsp': 48,
};

export class UnitConverter {
  static canConvert(from: Unit, to: Unit): boolean {
    if (from === to) return true;
    if (from === 'pcs' || to === 'pcs') return from === to;
    
    const key = `${from}_${to}`;
    return key in conversionRates;
  }
  
  static convert(amount: number, from: Unit, to: Unit): number {
    if (from === to) return amount;
    
    const directKey = `${from}_${to}`;
    if (directKey in conversionRates) {
      return amount * conversionRates[directKey];
    }
    
    const reverseKey = `${to}_${from}`;
    if (reverseKey in conversionRates) {
      return amount / conversionRates[reverseKey];
    }
    
    // Try two-step conversion through common units
    const commonUnits = ['ml', 'g'];
    for (const common of commonUnits) {
      const firstKey = `${from}_${common}`;
      const secondKey = `${common}_${to}`;
      
      if (firstKey in conversionRates && secondKey in conversionRates) {
        const intermediate = amount * conversionRates[firstKey];
        return intermediate * conversionRates[secondKey];
      }
    }
    
    throw new Error(`Cannot convert from ${from} to ${to}`);
  }
  
  static normalizeToBase(amount: number, unit: Unit): { amount: number; unit: Unit } {
    switch (unit) {
      case 'kg':
        return { amount: amount * 1000, unit: 'g' };
      case 'l':
        return { amount: amount * 1000, unit: 'ml' };
      case 'tsp':
      case 'tbsp':
      case 'cup':
        return { amount: this.convert(amount, unit, 'ml'), unit: 'ml' };
      default:
        return { amount, unit };
    }
  }
}