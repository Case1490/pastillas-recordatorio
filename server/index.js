import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import UserRoutes from "./routes/UserRoutes.js";
import TomaRoutes from "./routes/TomaRoutes.js";
import PastillaRoutes from "./routes/PastillaRoutes.js";
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

//Middlewares
app.use(cors());
app.use(express.json());

//1. Rutas (Endpoints)
app.use("/api/usuarios", UserRoutes);
app.use("/api/tomas", TomaRoutes);
app.use("/api/pastillas", PastillaRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "Servidor de pastillero en funcionamiento con ES Modules",
  });
});

app.listen(PORT, () => {
  console.log("Servidor express escuchando en", PORT);
});
