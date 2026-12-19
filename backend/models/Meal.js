const mongoose = require("mongoose");

const nutritionSchema = new mongoose.Schema(
  {
    calories: { type: Number, required: true, min: 0 },
    protein: { type: Number, required: true, min: 0 },
    carbs: { type: Number, required: true, min: 0 },
    fat: { type: Number, required: true, min: 0 },
    fiber: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);

const mealSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    foodId: { type: String, required: true, trim: true },
    foodName: { type: String, required: true, trim: true, maxlength: 100 },
    category: { type: String, enum: ["Breakfast", "Lunch", "Snacks", "Dinner"], required: true },
    serving: { type: String, required: true, maxlength: 80 },
    servings: { type: Number, required: true, min: 0.25, max: 20 },
    nutrition: { type: nutritionSchema, required: true },
    consumedAt: { type: Date, required: true, default: Date.now }
  },
  { timestamps: true }
);

mealSchema.index({ user: 1, consumedAt: -1 });

module.exports = mongoose.model("Meal", mealSchema);
