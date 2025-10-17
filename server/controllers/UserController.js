import * as UserModel from "../models/UserModel.js";

export const listUsers = async (req, res) => {
  try {
    const users = await UserModel.getAllUsers();
    res.json(users);
  } catch (error) {
    console.error("Error al obtener usuarios: ", error);
    res.status(500).json({ error: "Error interno del servidor." });
  }
};
