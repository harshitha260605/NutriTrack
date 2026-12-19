const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const {
  createMeal,
  getMeals,
  getDailySummary,
  updateMeal,
  deleteMeal
} = require("../controllers/mealController");

router.use(protect);
router.get("/summary", getDailySummary);
router.route("/").get(getMeals).post(createMeal);
router.route("/:id").put(updateMeal).delete(deleteMeal);

module.exports = router;
