import Category from "../models/Category.js";

class CategoryController {
  async getAll(req, res) {
    try {
      const categories = await Category.find();
      res.json(categories);
    } catch (err) {
      res.status(500).json({ message: "Ошибка получения категорий: " + err });
    }
  }

  async createCategory(req, res) {
    try {
      const { name } = req.body;
      if (!name) {
        return res.status(400).json({ message: "Введите название" });
      }
      const candidate = await Category.findOne({ name });
      if (candidate) {
        return res.status(400).json({ message: "Такая категория уже существует" });
      }
      const category = await Category.create({ name });
      res.status(200).json(category);
    } catch (err) {
      res.status(500).json({ message: "Ошибка добавления категории: " + err });
    }
  }
}

export default new CategoryController();
