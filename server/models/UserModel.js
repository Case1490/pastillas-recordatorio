import db from "../config/db.js";

export const getAllUsers = async () => {
  // La consulta obtiene todos los usuarios activos
  const [rows] = await db.query(
    "SELECT id, nombre, email, rol FROM Usuarios WHERE activo = TRUE"
  );
  return rows;
};
