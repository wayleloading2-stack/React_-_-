class Admin {
  checkAdmin(req, res, next) {
    if (req.user?.role !== "admin") {
      return res.status(403).json({ message: "Только для админа" });
    }
    next();
  }
}

export default new Admin();
