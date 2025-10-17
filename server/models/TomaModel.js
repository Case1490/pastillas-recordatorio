import db from "../config/db.js";

/**
 * Registra una toma en la base de datos y marca una reducción de stock.
 * @param {number} pastilla_id - El ID de la pastilla (medicamento).
 * @param {string} hora_programada - La hora de la toma ('08:00:00' o '20:00:00').
 * @returns {Promise<number>} El ID de la nueva toma registrada.
 */

export const registerToma = async (pastilla_id, hora_programada) => {
  //1. Registrar la toma
  const [result] = await db.query(
    "INSERT INTO Tomas (pastilla_id, fecha_toma, hora_programada, tomada, hora_real_toma) VALUES (?, CURDATE(), ?, TRUE, NOW())",
    [pastilla_id, hora_programada]
  );

  //2. Reducir el stock en 0.5 unidades
  await db.query(
    "UPDATE Pastillas SET stock_actual = stock_actual - 0.5 WHERE id = ?",
    [pastilla_id]
  );

  //3. Obtener el nuevo stock para la alerta (se puede agregar aquí o en el controlador)

  return result.insertId;
};

/**
 * Obtiene el estado de las tomas programadas para la fecha actual.
 */
export const getDailyTomaStatus = async () => {
  // La consulta intenta obtener el estado actual de las 8am y 8pm para el día de hoy
  const query = `
        SELECT 
            p.id AS pastilla_id,
            p.nombre,
            p.stock_actual,
            p.umbral_alerta,
            CASE WHEN t_am.tomada IS NOT NULL THEN TRUE ELSE FALSE END AS tomada_am,
            CASE WHEN t_pm.tomada IS NOT NULL THEN TRUE ELSE FALSE END AS tomada_pm,
            t_am.hora_real_toma AS hora_toma_am,
            t_pm.hora_real_toma AS hora_toma_pm
        FROM Pastillas p
        LEFT JOIN Tomas t_am ON p.id = t_am.pastilla_id 
                            AND t_am.fecha_toma = CURDATE() 
                            AND t_am.hora_programada = '08:00:00'
        LEFT JOIN Tomas t_pm ON p.id = t_pm.pastilla_id 
                            AND t_pm.fecha_toma = CURDATE() 
                            AND t_pm.hora_programada = '20:00:00'
        WHERE p.id = 1; -- Asumiendo que solo hay una pastilla por ahora (ID 1)
    `;
  const [rows] = await db.query(query);
  return rows;
};
