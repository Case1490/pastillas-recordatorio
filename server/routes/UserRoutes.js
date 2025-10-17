import { Router } from "express";
import { listUsers } from "../controllers/UserController.js";

const router = Router();

router.get("/", listUsers);

export default router;
