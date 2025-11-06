import { analyzeFood, analyzeFoodImage } from "../utils/aiModel.js";
import FoodLog from "../models/foodLogModel.js";

export const checkFood = async (req, res) => {
  try {
    const { inputType, inputData, userId, imageData, macros = {}, foodName } = req.body;
    const effectiveUserId = req.userId || userId;

    console.log("Received request:", { inputType, foodName, macros });

    let resultData = {};

    if (inputType === "text") {
      resultData = await analyzeFood(inputData || "", macros);
    } else if (inputType === "image") {
      if (!imageData) return res.status(400).json({ message: "imageData required" });
      resultData = await analyzeFoodImage(imageData, macros);
    } else if (inputType === "manual") {
      resultData = await analyzeManualFood(foodName, macros);
    } else {
      return res.status(400).json({ message: "Unsupported inputType" });
    }

    // Save to database
    const log = await FoodLog.create({
      user: effectiveUserId,
      inputType,
      inputData: inputData || foodName || "",
      imageLabels: resultData.imageLabels || [],
      macros: resultData.macros || macros,
      result: resultData.result,
      suggestions: resultData.suggestions,
      healthScore: resultData.healthScore,
      detectedFoods: resultData.detectedFoods || [],
      diseaseRisks: resultData.diseaseRisks || [],
      healthWarnings: resultData.healthWarnings || []
    });

    console.log("Manual macros received:", macros);
    console.log("Disease risks calculated:", resultData.diseaseRisks?.length || 0);
    console.log("Health warnings:", resultData.healthWarnings?.length || 0);

    res.json({
      result: resultData.result,
      suggestions: resultData.suggestions,
      imageLabels: resultData.imageLabels || [],
      macros: resultData.macros || macros,
      healthScore: resultData.healthScore,
      detectedFoods: resultData.detectedFoods || [],
      diseaseRisks: resultData.diseaseRisks || [],
      healthWarnings: resultData.healthWarnings || [],
      logId: log._id,
    });
  } catch (err) {
    const status = err?.response?.status || 500;
    const payload = err?.response?.data || { error: err.message };
    console.error("checkFood error:", status, payload);
    res.status(status).json({ 
      message: "AI Error", 
      error: payload,
      diseaseRisks: [],
      healthWarnings: []
    });
  }
};

// Enhanced manual food analysis with proper disease risk calculation
const analyzeManualFood = async (foodName, macros) => {
  try {
    console.log("Analyzing manual food with macros:", macros);
    
    // Calculate health score based on manual macros
    const healthScore = calculateManualHealthScore(macros);
    
    // Analyze disease risks based on manual macros
    const diseaseAnalysis = analyzeManualDiseaseRisks(macros);
    
    // Generate suggestions based on manual input
    const suggestions = generateManualSuggestions(macros, diseaseAnalysis);
    
    const resultText = `Manual entry: ${foodName || 'Custom food'} (Health Score: ${healthScore}/100)`;
    
    console.log("Manual analysis result:", {
      healthScore,
      diseaseRisks: diseaseAnalysis.risks.length,
      healthWarnings: diseaseAnalysis.warnings.length
    });

    return {
      result: resultText,
      suggestions,
      healthScore,
      macros,
      diseaseRisks: diseaseAnalysis.risks,
      healthWarnings: diseaseAnalysis.warnings,
      analyzedText: foodName || 'Manual food entry'
    };
  } catch (error) {
    console.error("Manual food analysis error:", error);
    
    return {
      result: `Manual entry: ${foodName || 'Custom food'} (Analysis Error)`,
      suggestions: "Please check your nutritional values and try again.",
      healthScore: 50,
      macros,
      diseaseRisks: [],
      healthWarnings: [],
      analyzedText: foodName || 'Manual food entry'
    };
  }
};

// Manual health score calculation
const calculateManualHealthScore = (macros) => {
  let score = 50; // Start neutral

  const { 
    protein = 0, fat = 0, carbs = 0, calories = 0,
    sugar = 0, fiber = 0, sodium = 0, cholesterol = 0, saturatedFat = 0 
  } = macros;

  // Protein scoring (good)
  if (protein >= 20 && protein <= 40) score += 15;
  else if (protein > 40) score += 10;
  else if (protein < 10) score -= 10;

  // Fat scoring (moderate is good)
  if (fat >= 10 && fat <= 25) score += 10;
  else if (fat > 35) score -= 15;
  else if (fat < 5) score -= 5;

  // Carbs scoring (moderate is good)
  if (carbs >= 30 && carbs <= 60) score += 10;
  else if (carbs > 80) score -= 10;

  // Calories scoring
  if (calories >= 300 && calories <= 600) score += 10;
  else if (calories > 800) score -= 15;
  else if (calories < 200) score -= 5;

  // Enhanced nutritional scoring
  if (sugar > 25) score -= Math.min(20, (sugar - 25) * 0.8);
  if (sugar < 5) score += 5;

  if (fiber > 5) score += Math.min(15, (fiber - 5) * 2);
  if (fiber < 2) score -= 5;

  if (sodium > 1500) score -= Math.min(15, (sodium - 1500) / 100);
  if (sodium < 500) score += 5;

  if (cholesterol > 200) score -= Math.min(10, (cholesterol - 200) / 20);

  if (saturatedFat > 10) score -= Math.min(15, (saturatedFat - 10) * 1.2);

  return Math.max(0, Math.min(100, Math.round(score)));
};

// Manual disease risk analysis
const analyzeManualDiseaseRisks = (macros) => {
  const risks = [];
  const warnings = [];
  
  const { 
    sugar = 0, fiber = 0, sodium = 0, cholesterol = 0, 
    saturatedFat = 0, calories = 0, fat = 0 
  } = macros;

  // Diabetes risk - based on sugar
  if (sugar > 30) {
    risks.push({
      disease: "Type 2 Diabetes",
      riskLevel: sugar > 50 ? "High" : "Moderate",
      reason: `High sugar content (${sugar}g) can lead to insulin resistance and diabetes`,
      recommendation: "Reduce added sugars, choose whole fruits instead of sugary drinks and desserts"
    });
  }

  // Hypertension risk - based on sodium
  if (sodium > 2000) {
    risks.push({
      disease: "Hypertension (High Blood Pressure)",
      riskLevel: sodium > 3000 ? "High" : "Moderate", 
      reason: `High sodium intake (${sodium}mg) can increase blood pressure and strain cardiovascular system`,
      recommendation: "Choose low-sodium alternatives, use herbs and spices instead of salt"
    });
  }

  // Heart disease risk - based on saturated fat and cholesterol
  if (saturatedFat > 15 || cholesterol > 250) {
    risks.push({
      disease: "Heart Disease",
      riskLevel: saturatedFat > 25 || cholesterol > 300 ? "High" : "Moderate",
      reason: `High saturated fat (${saturatedFat}g) and cholesterol (${cholesterol}mg) can raise bad cholesterol levels`,
      recommendation: "Replace saturated fats with unsaturated fats like olive oil, nuts, and avocado"
    });
  }

  // Obesity risk - based on calories and fat
  if (calories > 800 || fat > 35) {
    risks.push({
      disease: "Obesity",
      riskLevel: calories > 1200 ? "High" : "Moderate",
      reason: `High calorie density (${calories} calories) can contribute to weight gain`,
      recommendation: "Include more low-calorie, high-volume foods like vegetables and fruits"
    });
  }

  // Health warnings
  if (fiber < 3) {
    warnings.push({
      issue: "Low Fiber Intake",
      impact: "May lead to digestive problems, constipation, and increased disease risk",
      recommendation: "Add more fruits, vegetables, whole grains, and legumes to your diet"
    });
  }

  if (sugar > 20 && fiber < 5) {
    warnings.push({
      issue: "High Sugar with Low Fiber",
      impact: "Combination can cause blood sugar spikes and increased diabetes risk", 
      recommendation: "Balance sugary foods with high-fiber options to slow sugar absorption"
    });
  }

  return { risks, warnings };
};

// Manual suggestions generator
const generateManualSuggestions = (macros, diseaseAnalysis) => {
  const suggestions = [];
  const { protein = 0, fat = 0, carbs = 0, calories = 0, sugar = 0, fiber = 0, sodium = 0 } = macros;

  // Base suggestions based on macros
  if (calories > 800) {
    suggestions.push("Consider reducing portion size for better calorie control.");
  }
  
  if (protein < 15) {
    suggestions.push("Add more protein sources like lean meat, fish, eggs, or legumes.");
  }
  
  if (fat > 30) {
    suggestions.push("Opt for healthier cooking methods like grilling or baking instead of frying.");
  }
  
  if (carbs > 70) {
    suggestions.push("Balance carbohydrates with protein and healthy fats for sustained energy.");
  }

  if (sugar > 25) {
    suggestions.push("Reduce added sugars and choose natural sweeteners like fruits.");
  }

  if (fiber < 5) {
    suggestions.push("Increase fiber intake with more vegetables, fruits, and whole grains.");
  }

  if (sodium > 1500) {
    suggestions.push("Watch sodium intake by choosing fresh foods over processed options.");
  }

  // Add disease-specific suggestions
  if (diseaseAnalysis.risks.length > 0) {
    suggestions.push("For long-term health, focus on reducing identified risk factors through dietary adjustments.");
  }

  // Default suggestion if no specific issues
  if (suggestions.length === 0) {
    suggestions.push("Maintain this balanced nutritional profile with variety for optimal health.");
  }

  return suggestions.join(" ");
};