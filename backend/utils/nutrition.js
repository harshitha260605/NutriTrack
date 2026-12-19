const NUTRITION_KEYS = ["calories", "protein", "carbs", "fat", "fiber"];

const calculateNutrition = (food, servings) =>
  Object.fromEntries(
    NUTRITION_KEYS.map((key) => [
      key,
      Number((food[key] * servings).toFixed(2))
    ])
  );

const isValidServings = (value) =>
  typeof value === "number" &&
  Number.isFinite(value) &&
  value >= 0.25 &&
  value <= 20;

module.exports = { calculateNutrition, isValidServings };
