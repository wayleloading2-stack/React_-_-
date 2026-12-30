import User from "../models/User.js";
import passwordService from "../services/passwordService.js";
import tokenService from "../services/tokenService.js";

class AuthController {
  async register(req, res) {
    try {
      const { firstName, lastName, email, password, avatar } = req.body;

      if (!firstName || !lastName || !email || !password) {
        return res.status(400).json({ message: "Заполните все поля" });
      }

      const candidate = await User.findOne({ email });
      if (candidate) {
        return res.status(400).json({ message: "Такой email уже существует" });
      }

      const hashPassword = await passwordService.hashPassword(password);
      const role = email === process.env.ADMIN_USER ? "admin" : "user";

      const user = await User.create({
        firstName,
        lastName,
        email,
        password: hashPassword,
        avatar: avatar || "",
        role,
      });

      const token = tokenService.generateToken(user._id);

      res.status(200).json({
        token,
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          avatar: user.avatar,
          role: user.role,
        },
      });
    } catch (err) {
      res.status(500).json({ message: "Ошибка регистрации: " + err });
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: "Введите email и пароль" });
      }

      const user = await User.findOne({ email }).select("+password");
      if (!user) {
        return res.status(400).json({ message: "Неверный email или пароль" });
      }

      const ok = await passwordService.comparePassword(password, user.password);
      if (!ok) {
        return res.status(400).json({ message: "Неверный email или пароль" });
      }

      const token = tokenService.generateToken(user._id);

      res.json({
        token,
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          avatar: user.avatar,
          role: user.role,
        },
      });
    } catch (err) {
      res.status(500).json({ message: "Ошибка входа: " + err });
    }
  }

  async getMe(req, res) {
    const { _id, firstName, lastName, email, avatar, role } = req.user;
    res.json({ id: _id, firstName, lastName, email, avatar, role });
  }

  async deleteUser(req, res) {
    try {
      const { id } = req.params;
      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({ message: "Пользователь не найден" });
      }
      if (user.role === "admin") {
        return res.status(403).json({ message: "Админа нельзя удалить" });
      }
      await User.findByIdAndDelete(id);
      res.json({ message: "Пользователь удален" });
    } catch (err) {
      res.status(500).json({ message: "Ошибка удаления: " + err });
    }
  }
}

export default new AuthController();
