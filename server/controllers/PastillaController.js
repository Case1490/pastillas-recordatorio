import * as PastillaModel from "../models/PastillaModel.js";

/**
 * POST /api/pastillas/refill - Reabastece el stock.
 */
export const refillStock = async (req, res) => {
  try {
    const { pastilla_id, cantidad } = req.body;

    if (!pastilla_id || typeof cantidad !== "number" || cantidad <= 0) {
      res.status(400).json({ message: "Datos de reabastecimiento inválidos." });
      return;
    }

    //Ejecutar la lógica de reabastecimiento
    await PastillaModel.refillStock(pastilla_id, cantidad);

    //Obtener el nuevo stock para devolverlo al cliente
    const newStock = await PastillaModel.getCurrentStock(pastilla_id);

    res.status(200).json({
      message: "Stock reabastecido con éxito.",
      newStock: newStock,
    });
  } catch (error) {
    console.error("Error al reabastecer el stock:", error.message);
    res
      .status(500)
      .json({ error: "Error interno del servidor al reabastecer." });
  }
};
