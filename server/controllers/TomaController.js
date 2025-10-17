import * as TomaModel from "../models/TomaModel.js";
import { sendStockAlertEmail } from "../services/notificationService.js"; // Importar la función de alerta

/**
 * POST /api/tomas/marcar - Marca una toma y resta stock (0.5).
 */
export const markTake = async (req, res) => {
  try {
    const { pastilla_id, hora_programada } = req.body;

    if (!pastilla_id || !hora_programada) {
      res.status(400).json({ message: "Faltan parámetros" });
      return;
    }

    // 1. Registrar la toma y obtener el estado actualizado
    const result = await TomaModel.registerToma(pastilla_id, hora_programada);
    const newId = result.tomaId; // Asumiendo que registerToma devuelve { tomaId, stockActual, umbralAlerta, nombre }

    // 2. Verificar si el stock está bajo y enviar alerta de correo
    // Nota: Se asume que registerToma devuelve el stock y el umbral/nombre de la pastilla
    if (result && parseFloat(result.stockActual) <= result.umbralAlerta) {
      await sendStockAlertEmail(
        result.nombre,
        result.stockActual,
        result.umbralAlerta
      );
    }

    res.status(201).json({
      message: `Toma registrada y stock actualizado. ID: ${newId}`,
      tomaId: newId,
    });
  } catch (error) {
    console.error("Error al marcar la toma y actualizar stock:", error.message);
    res
      .status(500)
      .json({ error: "Error interno del servidor al procesar la toma." });
  }
};

/**
 * GET /api/tomas/estado - Obtiene el estado de las tomas del día.
 */
export const getTomaStatus = async (req, res) => {
  try {
    const status = await TomaModel.getDailyTomaStatus();
    if (status.length === 0) {
      res
        .status(404)
        .json({ message: "Pastilla no encontrada o error en la consulta." });
      return;
    }
    res.status(200).json(status[0]); // Retorna el único registro de estado (para pastilla ID 1)
  } catch (error) {
    console.error("Error al obtener el estado de tomas:", error.message);
    res
      .status(500)
      .json({ error: "Error interno del servidor al obtener el estado." });
  }
};
