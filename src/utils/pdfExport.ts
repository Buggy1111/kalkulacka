import jsPDF from 'jspdf';
import type { Recipe, Ingredient, CalculationResult } from '../models/types';

export const exportRecipeToPDF = (
  recipe: Recipe,
  ingredients: Ingredient[],
  calculationResult?: CalculationResult
) => {
  const pdf = new jsPDF();
  let yPosition = 20;
  
  // Nastavení fontů
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(20);
  
  // Název receptu
  pdf.text(recipe.name, 20, yPosition);
  yPosition += 15;
  
  // Popis
  if (recipe.description) {
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(12);
    pdf.text(recipe.description, 20, yPosition);
    yPosition += 10;
  }
  
  yPosition += 5;
  
  // Základní informace
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(14);
  pdf.text('Základní informace:', 20, yPosition);
  yPosition += 8;
  
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(11);
  pdf.text(`Počet porcí: ${recipe.servings}`, 25, yPosition);
  yPosition += 6;
  
  if (recipe.preparationTime) {
    pdf.text(`Čas přípravy: ${recipe.preparationTime} min`, 25, yPosition);
    yPosition += 6;
  }
  
  if (recipe.bakingTime) {
    pdf.text(`Čas pečení: ${recipe.bakingTime} min`, 25, yPosition);
    yPosition += 6;
  }
  
  if (recipe.bakingTemperature) {
    pdf.text(`Teplota: ${recipe.bakingTemperature}°C`, 25, yPosition);
    yPosition += 6;
  }
  
  yPosition += 5;
  
  // Suroviny
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(14);
  pdf.text('Suroviny:', 20, yPosition);
  yPosition += 8;
  
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(11);
  
  recipe.ingredients.forEach((recipeIng) => {
    const ingredient = ingredients.find(ing => ing.id === recipeIng.ingredientId);
    if (ingredient) {
      const text = `• ${ingredient.name}: ${recipeIng.amount} ${recipeIng.unit}`;
      pdf.text(text, 25, yPosition);
      yPosition += 6;
      
      // Kontrola konce stránky
      if (yPosition > 270) {
        pdf.addPage();
        yPosition = 20;
      }
    }
  });
  
  // Kalkulace nákladů
  if (calculationResult) {
    yPosition += 5;
    
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(14);
    pdf.text('Kalkulace nákladů:', 20, yPosition);
    yPosition += 8;
    
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(11);
    
    pdf.text(`Celkové náklady: ${calculationResult.totalCost.toFixed(2)} CZK`, 25, yPosition);
    yPosition += 6;
    
    pdf.text(`Náklady na porci: ${calculationResult.costPerServing.toFixed(2)} CZK`, 25, yPosition);
    yPosition += 6;
    
    if (calculationResult.suggestedPrice) {
      pdf.text(`Doporučená cena: ${calculationResult.suggestedPrice.toFixed(2)} CZK`, 25, yPosition);
      yPosition += 6;
    }
    
    yPosition += 5;
    
    // Rozložení nákladů
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.text('Rozložení nákladů po surovinách:', 25, yPosition);
    yPosition += 8;
    
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    
    calculationResult.ingredientCosts.forEach((cost) => {
      const text = `• ${cost.name}: ${cost.amount} ${cost.unit} = ${cost.cost.toFixed(2)} CZK`;
      pdf.text(text, 30, yPosition);
      yPosition += 5;
      
      if (yPosition > 270) {
        pdf.addPage();
        yPosition = 20;
      }
    });
  }
  
  // Poznámky
  if (recipe.notes) {
    yPosition += 10;
    
    if (yPosition > 250) {
      pdf.addPage();
      yPosition = 20;
    }
    
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(14);
    pdf.text('Poznámky:', 20, yPosition);
    yPosition += 8;
    
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(11);
    
    // Rozdělení poznámek na řádky
    const notes = pdf.splitTextToSize(recipe.notes, 170);
    notes.forEach((line: string) => {
      pdf.text(line, 25, yPosition);
      yPosition += 6;
      
      if (yPosition > 270) {
        pdf.addPage();
        yPosition = 20;
      }
    });
  }
  
  // Patička
  const pageCount = pdf.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    pdf.setPage(i);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.text(`Vygenerováno z Kalkulačky pro pečení • Strana ${i}/${pageCount}`, 20, 285);
    pdf.text(new Date().toLocaleDateString('cs-CZ'), 170, 285);
  }
  
  // Stažení
  const fileName = `${recipe.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_recept.pdf`;
  pdf.save(fileName);
};

export const exportIngredientsListToPDF = (ingredients: Ingredient[]) => {
  const pdf = new jsPDF();
  let yPosition = 20;
  
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(20);
  pdf.text('Seznam surovin', 20, yPosition);
  yPosition += 15;
  
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(11);
  pdf.text(`Celkem surovin: ${ingredients.length}`, 20, yPosition);
  yPosition += 15;
  
  // Hlavička tabulky
  pdf.setFont('helvetica', 'bold');
  pdf.text('Název', 20, yPosition);
  pdf.text('Cena/jednotka', 80, yPosition);
  pdf.text('Jednotka', 130, yPosition);
  pdf.text('Kategorie', 160, yPosition);
  yPosition += 8;
  
  // Čára pod hlavičkou
  pdf.line(20, yPosition - 2, 190, yPosition - 2);
  yPosition += 2;
  
  pdf.setFont('helvetica', 'normal');
  
  ingredients.forEach((ingredient) => {
    if (yPosition > 270) {
      pdf.addPage();
      yPosition = 20;
    }
    
    pdf.text(ingredient.name, 20, yPosition);
    pdf.text(`${ingredient.pricePerUnit} CZK`, 80, yPosition);
    pdf.text(ingredient.unit, 130, yPosition);
    pdf.text(ingredient.category || '-', 160, yPosition);
    yPosition += 7;
  });
  
  // Patička
  const pageCount = pdf.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    pdf.setPage(i);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.text(`Vygenerováno z Kalkulačky pro pečení • Strana ${i}/${pageCount}`, 20, 285);
    pdf.text(new Date().toLocaleDateString('cs-CZ'), 170, 285);
  }
  
  pdf.save('seznam_surovin.pdf');
};