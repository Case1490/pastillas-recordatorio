import db from "../config/db.js";

/**
 * Registra una toma de pastilla. También se usa internamente para restar stock.
 * @param {number} pastilla_id - ID de la pastilla.
 * @param {string} hora_programada - Hora (08:00:00 o 20:00:00).
 * @returns {Promise<string>} Mensaje de stock restante para alerta.
 */
export const registerToma = async (pastilla_id, hora_programada) => {
  const hora = hora_programada === "08:00:00" ? "tomada_am" : "tomada_pm";
  const hora_toma =
    hora_programada === "08:00:00" ? "hora_toma_am" : "hora_toma_pm";

  const currentTime = new Date().toISOString().slice(11, 19); // HH:MM:SS
  const currentDate = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

  // 1. Marcar la toma en la tabla Tomas
  const tomaQuery = `
        INSERT INTO Tomas (pastilla_id, ${hora}, ${hora_toma}, fecha)
        VALUES (?, TRUE, ?, ?)
        ON DUPLICATE KEY UPDATE 
            ${hora} = VALUES(${hora}), 
            ${hora_toma} = VALUES(${hora_toma});
    `;
  await db.query(tomaQuery, [pastilla_id, currentTime, currentDate]);

  // 2. Restar 0.5 unidades del stock
  const updateStockQuery = `
        UPDATE Pastillas 
        SET stock_actual = stock_actual - 0.5 
        WHERE id = ?;
    `;
  await db.query(updateStockQuery, [pastilla_id]);

  // 3. Obtener el stock actualizado para la alerta
  const [rows] = await db.query(
    "SELECT stock_actual, umbral_alerta FROM Pastillas WHERE id = ?",
    [pastilla_id]
  );

  if (rows.length > 0) {
    const { stock_actual, umbral_alerta } = rows[0];
    // Retorna el stock actual y el umbral separados por coma
    return `${parseFloat(stock_actual)},${parseFloat(umbral_alerta)}`;
  }

  return "0,0"; // Stock 0 si falla
};

/**
 * Obtiene el estado de las tomas del día para el dashboard.
 */
export const getDailyTomaStatus = async (pastilla_id = 1) => {
  // Usamos la hora local de la base de datos o asumimos la actual
  const currentDate = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

  const query = `
        SELECT
            p.id AS pastilla_id,
            p.nombre,
            p.stock_actual,
            p.umbral_alerta,
            COALESCE(t.tomada_am, FALSE) AS tomada_am,
            COALESCE(t.tomada_pm, FALSE) AS tomada_pm,
            t.hora_toma_am,
            t.hora_toma_pm
        FROM Pastillas p
        LEFT JOIN Tomas t ON p.id = t.pastilla_id AND t.fecha = ?
        WHERE p.id = ?;
    `;
  const [rows] = await db.query(query, [currentDate, pastilla_id]);
  return rows;
};

/**
 * Aumenta el stock actual de una pastilla y registra la recarga.
 * @param {number} pastilla_id - ID de la pastilla a reabastecer.
 * @param {number} cantidad - Cantidad a sumar al stock (debe ser un número entero).
 * @returns {Promise<number>} Nuevo stock actual.
 */
export const refillStock = async (pastilla_id, cantidad) => {
  // 1. Aumentar el stock actual
  await db.query(
    "UPDATE Pastillas SET stock_actual = stock_actual + ? WHERE id = ?",
    [cantidad, pastilla_id]
  );

  // 2. Registrar la recarga en la tabla StockLog
  await db.query(
    "INSERT INTO StockLog (pastilla_id, cantidad_recargada) VALUES (?, ?)",
    [pastilla_id, cantidad]
  );

  // 3. Obtener el nuevo stock
  const newStock = await getCurrentStock(pastilla_id);
  return newStock;
};

/**
 * Obtiene el stock actual de una pastilla (útil para verificar).
 * @param {number} pastilla_id - ID de la pastilla.
 * @returns {Promise<number>} Stock actual.
 */
export const getCurrentStock = async (pastilla_id = 1) => {
  const [rows] = await db.query(
    "SELECT stock_actual FROM Pastillas WHERE id = ?",
    [pastilla_id]
  );
  return rows[0] ? parseFloat(rows[0].stock_actual) : 0;
};
