const test = require("node:test");
const assert = require("node:assert/strict");
const { calculateNutrition, isValidServings } = require("../utils/nutrition");

const chicken = {
  calories: 165,
  protein: 31,
  carbs: 0,
  fat: 3.6,
  fiber: 0
};

test("calculates nutrition for multiple servings", () => {
  assert.deepEqual(calculateNutrition(chicken, 2), {
    calories: 330,
    protein: 62,
    carbs: 0,
    fat: 7.2,
    fiber: 0
  });
});

test("rounds calculated nutrition to two decimal places", () => {
  assert.equal(calculateNutrition(chicken, 0.5).fat, 1.8);
});

test("accepts only numeric servings from 0.25 through 20", () => {
  assert.equal(isValidServings(1), true);
  assert.equal(isValidServings(0.25), true);
  assert.equal(isValidServings(20), true);
  assert.equal(isValidServings(0), false);
  assert.equal(isValidServings(20.25), false);
  assert.equal(isValidServings("1"), false);
  assert.equal(isValidServings(NaN), false);
});
