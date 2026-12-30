import { Router } from "express";
import categoryController from "../controllers/categoryController.js";
import auth from "../middleware/auth.js";

const router = Router();

router.get("/", categoryController.getAll);
router.post("/create", auth.authUser, categoryController.createCategory);

export default router;
