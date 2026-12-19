const foods = require("../data/foods");

exports.getFoods = (req, res) => {
  const search = String(req.query.search || "").trim().toLowerCase();
  const category = String(req.query.category || "").trim().toLowerCase();

  const results = foods.filter((food) => {
    const matchesSearch =
      !search ||
      food.name.toLowerCase().includes(search) ||
      food.category.toLowerCase().includes(search);
    const matchesCategory = !category || food.category.toLowerCase() === category;
    return matchesSearch && matchesCategory;
  });

  return res.status(200).json({ count: results.length, foods: results });
};
