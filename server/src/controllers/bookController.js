import Book from "../models/Book.js";
import fileService from "../services/fileService.js";

class BookController {
  async getAll(req, res) {
    try {
      const books = await Book.find().populate("user", "firstName lastName email").populate("category", "name");
      res.json(books);
    } catch (err) {
      res.status(500).json({ message: "Ошибка получения книг: " + err });
    }
  }

  async getOne(req, res) {
    try {
      const { id } = req.params;
      const book = await Book.findById(id).populate("user", "firstName lastName email").populate("category", "name");
      if (!book) {
        return res.status(404).json({ message: "Книга не найдена" });
      }
      res.json(book);
    } catch (err) {
      res.status(500).json({ message: "Ошибка получения книги: " + err });
    }
  }

  async createBook(req, res) {
    try {
      const { title, author, description, price, quantity, category } = req.body;

      if (!title || !author || !price) {
        return res.status(400).json({ message: "Название, автор и цена обязательны" });
      }

      let image = "";
      if (req.files && req.files.image) {
        image = await fileService.saveFile(req.files.image);
      }

      const book = await Book.create({
        title,
        author,
        description: description || "",
        price: Number(price),
        quantity: quantity ? Number(quantity) : 1,
        image,
        category: category || undefined,
        user: req.user._id,
      });

      res.status(200).json(book);
    } catch (err) {
      res.status(500).json({ message: "Ошибка добавления книги: " + err });
    }
  }

  async updateBook(req, res) {
    try {
      const { id } = req.params;
      const { title, author, description, price, quantity, category } = req.body;

      const book = await Book.findById(id);
      if (!book) {
        return res.status(404).json({ message: "Книга не найдена" });
      }

      const isOwner = book.user && book.user.toString() === req.user._id.toString();
      const isAdmin = req.user.role === "admin";
      if (!isOwner && !isAdmin) {
        return res.status(403).json({ message: "Можно изменять только свои книги" });
      }

      if (req.files && req.files.image) {
        book.image = await fileService.saveFile(req.files.image);
      }

      book.title = title ?? book.title;
      book.author = author ?? book.author;
      book.description = description ?? book.description;
      book.price = price !== undefined ? Number(price) : book.price;
      book.quantity = quantity !== undefined ? Number(quantity) : book.quantity;
      book.category = category !== undefined ? category : book.category;

      await book.save();
      res.json(book);
    } catch (err) {
      res.status(500).json({ message: "Ошибка изменения книги: " + err });
    }
  }

  async deleteBook(req, res) {
    try {
      const { id } = req.params;
      const book = await Book.findById(id);
      if (!book) {
        return res.status(404).json({ message: "Книга не найдена" });
      }

      const isOwner = book.user && book.user.toString() === req.user._id.toString();
      const isAdmin = req.user.role === "admin";
      if (!isOwner && !isAdmin) {
        return res.status(403).json({ message: "Можно удалять только свои книги" });
      }

      await Book.findByIdAndDelete(id);
      res.json({ message: "Книга удалена" });
    } catch (err) {
      res.status(500).json({ message: "Ошибка удаления книги: " + err });
    }
  }

  async seedBooks() {
    const count = await Book.countDocuments();
    if (count > 0) return;

    await Book.create([
      {
        title: "Thunmanhandiya",
        author: "Mahagamasekara",
        description: "Классический роман",
        price: 12,
        quantity: 5,
        image: "",
      },
      {
        title: "Gamperaliya",
        author: "Martin Wickramasinghe",
        description: "Известный роман",
        price: 15,
        quantity: 4,
        image: "",
      },
      {
        title: "Nectar in a Sieve",
        author: "Kamala Markandaya",
        description: "Роман о деревенской Индии",
        price: 18,
        quantity: 3,
        image: "",
      },
      {
        title: "Adaraneeya Victoria",
        author: "Mohan Raj Madawala",
        description: "Популярный роман",
        price: 20,
        quantity: 6,
        image: "",
      },
    ]);
  }
}

export default new BookController();
