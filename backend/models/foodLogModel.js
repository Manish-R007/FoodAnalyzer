// In your foodLogModel.js
import mongoose from "mongoose";

const foodLogSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  inputType: { type: String, enum: ["text", "image", "manual"], required: true },
  inputData: String,
  imageLabels: [{ label: String, score: Number }],
  macros: {
    protein: Number,
    fat: Number,
    carbs: Number,
    calories: Number,
    sugar: Number,
    fiber: Number,
    sodium: Number,
    cholesterol: Number,
    saturatedFat: Number,
  },
  result: String,
  suggestions: String,
  healthScore: Number,
  detectedFoods: [String],
  diseaseRisks: [{
    disease: String,
    riskLevel: String,
    reason: String,
    recommendation: String
  }],
  healthWarnings: [{
    issue: String,
    impact: String,
    recommendation: String
  }],
  date: { type: Date, default: Date.now }
});

export default mongoose.model("FoodLog", foodLogSchema);