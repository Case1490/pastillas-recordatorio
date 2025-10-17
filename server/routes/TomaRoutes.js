import { Router } from "express";
import { markTake, getTomaStatus } from "../controllers/TomaController.js";

const router = Router();

//Ruta de tomas
router.post("/marcar", markTake);
router.get("/estado", getTomaStatus);

export default router;
