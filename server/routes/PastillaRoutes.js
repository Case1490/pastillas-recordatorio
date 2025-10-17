import { Router } from "express";
import { refillStock } from "../controllers/PastillaController.js";

const router = Router();

//Ruta para reestablecer el stock
router.post("/refill", refillStock);

export default router;
