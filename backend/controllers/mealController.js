const mongoose = require("mongoose");
const Meal = require("../models/Meal");
const foods = require("../data/foods");

const mealCategories = ["Breakfast", "Lunch", "Snacks", "Dinner"];
const nutritionKeys = ["calories", "protein", "carbs", "fat", "fiber"];

const getDayRange = (value) => {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return null;
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
};

const makeNutrition = (food, servings) =>
  Object.fromEntries(nutritionKeys.map((key) => [key, Number((food[key] * servings).toFixed(2))]));

const validServings = (value) =>
  typeof value === "number" && Number.isFinite(value) && value >= 0.25 && value <= 20;

exports.createMeal = async (req, res) => {
  try {
    const { foodId, category, servings = 1, consumedAt } = req.body || {};
    if (typeof foodId !== "string" || !mealCategories.includes(category) || !validServings(servings)) {
      return res.status(400).json({ message: "A valid food, meal category and serving quantity are required" });
    }

    const food = foods.find((item) => item.id === foodId);
    if (!food) return res.status(404).json({ message: "Food not found in catalogue" });

    const date = consumedAt === undefined ? new Date() : new Date(consumedAt);
    if (Number.isNaN(date.getTime()) || date.getTime() > Date.now() + 5 * 60 * 1000) {
      return res.status(400).json({ message: "Please provide a valid meal date and time" });
    }

    const meal = await Meal.create({
      user: req.userId,
      foodId: food.id,
      foodName: food.name,
      category,
      serving: food.serving,
      servings,
      nutrition: makeNutrition(food, servings),
      consumedAt: date
    });
    return res.status(201).json({ message: "Meal logged successfully", meal });
  } catch (error) {
    console.error("Create meal error:", error.name);
    return res.status(500).json({ message: "Could not log meal" });
  }
};

exports.getMeals = async (req, res) => {
  try {
    const range = getDayRange(req.query.date);
    if (!range) return res.status(400).json({ message: "Invalid date" });
    const meals = await Meal.find({
      user: req.userId,
      consumedAt: { $gte: range.start, $lt: range.end }
    }).sort({ consumedAt: -1 });
    return res.status(200).json({ count: meals.length, meals });
  } catch (error) {
    console.error("Get meals error:", error.name);
    return res.status(500).json({ message: "Could not retrieve meals" });
  }
};

exports.getDailySummary = async (req, res) => {
  try {
    const range = getDayRange(req.query.date);
    if (!range) return res.status(400).json({ message: "Invalid date" });
    const totals = await Meal.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(req.userId), consumedAt: { $gte: range.start, $lt: range.end } } },
      { $group: {
        _id: null,
        calories: { $sum: "$nutrition.calories" },
        protein: { $sum: "$nutrition.protein" },
        carbs: { $sum: "$nutrition.carbs" },
        fat: { $sum: "$nutrition.fat" },
        fiber: { $sum: "$nutrition.fiber" },
        mealCount: { $sum: 1 }
      } },
      { $project: { _id: 0, calories: { $round: ["$calories", 2] }, protein: { $round: ["$protein", 2] }, carbs: { $round: ["$carbs", 2] }, fat: { $round: ["$fat", 2] }, fiber: { $round: ["$fiber", 2] }, mealCount: 1 } }
    ]);
    return res.status(200).json({
      date: range.start.toISOString().slice(0, 10),
      totals: totals[0] || { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, mealCount: 0 }
    });
  } catch (error) {
    console.error("Daily summary error:", error.name);
    return res.status(500).json({ message: "Could not calculate daily summary" });
  }
};

exports.updateMeal = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid meal ID" });
    }
    const meal = await Meal.findOne({ _id: req.params.id, user: req.userId });
    if (!meal) return res.status(404).json({ message: "Meal not found" });

    const { category, servings, consumedAt } = req.body || {};
    if (category !== undefined) {
      if (!mealCategories.includes(category)) return res.status(400).json({ message: "Invalid meal category" });
      meal.category = category;
    }
    if (servings !== undefined) {
      if (!validServings(servings)) return res.status(400).json({ message: "Servings must be between 0.25 and 20" });
      const food = foods.find((item) => item.id === meal.foodId);
      if (!food) return res.status(400).json({ message: "Food is no longer available" });
      meal.servings = servings;
      meal.nutrition = makeNutrition(food, servings);
    }
    if (consumedAt !== undefined) {
      const date = new Date(consumedAt);
      if (Number.isNaN(date.getTime()) || date.getTime() > Date.now() + 5 * 60 * 1000) {
        return res.status(400).json({ message: "Invalid meal date and time" });
      }
      meal.consumedAt = date;
    }
    await meal.save();
    return res.status(200).json({ message: "Meal updated successfully", meal });
  } catch (error) {
    console.error("Update meal error:", error.name);
    return res.status(500).json({ message: "Could not update meal" });
  }
};

exports.deleteMeal = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid meal ID" });
    }
    const meal = await Meal.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!meal) return res.status(404).json({ message: "Meal not found" });
    return res.status(200).json({ message: "Meal deleted successfully" });
  } catch (error) {
    console.error("Delete meal error:", error.name);
    return res.status(500).json({ message: "Could not delete meal" });
  }
};
