import { Router } from "express";
import bookController from "../controllers/bookController.js";
import auth from "../middleware/auth.js";

const router = Router();

router.get("/", bookController.getAll);
router.get("/:id", bookController.getOne);
router.post("/create", auth.authUser, bookController.createBook);
router.patch("/update/:id", auth.authUser, bookController.updateBook);
router.delete("/delete/:id", auth.authUser, bookController.deleteBook);

export default router;
