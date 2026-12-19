const test = require("node:test");
const assert = require("node:assert/strict");
const foods = require("../data/foods");

test("food catalogue has unique IDs and complete nutrition values", () => {
  const ids = foods.map((food) => food.id);

  assert.equal(new Set(ids).size, foods.length);
  assert.ok(foods.length >= 100);

  for (const food of foods) {
    assert.ok(food.id && food.name && food.category && food.serving);
    for (const key of ["calories", "protein", "carbs", "fat", "fiber"]) {
      assert.equal(typeof food[key], "number", `${food.name}: ${key} must be numeric`);
      assert.ok(Number.isFinite(food[key]) && food[key] >= 0, `${food.name}: ${key} must be non-negative`);
    }
  }
});

test("food catalogue includes the main food groups", () => {
  const categories = new Set(foods.map((food) => food.category));

  for (const category of [
    "Breakfast", "Grains", "Protein", "Dairy", "Vegetables",
    "Fruits", "Nuts", "Snacks", "Indian meals", "Sides", "Beverages"
  ]) {
    assert.ok(categories.has(category), `Missing category: ${category}`);
  }
});
