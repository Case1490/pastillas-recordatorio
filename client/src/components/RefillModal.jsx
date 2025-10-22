import { useState } from "react";
import axios from "axios";

// Este componente utiliza clases de Tailwind CSS para su estilo.
const RefillModal = ({
  pastillaId,
  currentStock,
  onClose,
  onRefillSuccess,
}) => {
  const [refillQuantity, setRefillQuantity] = useState(""); // Usar string para la entrada
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const handleRefill = async () => {
    const quantity = parseInt(refillQuantity, 10);

    // Validación
    if (quantity <= 0 || isNaN(quantity)) {
      setError("La cantidad debe ser un número entero positivo.");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMessage(null);
    try {
      // POST /api/pastillas/refill
      // Nota: Aquí se asume que la URL de la API es correcta.
      const response = await axios.post("/api/pastillas/refill", {
        pastilla_id: pastillaId,
        cantidad: quantity,
      });

      // Mostrar mensaje de éxito en lugar de alert()
      setSuccessMessage(
        `¡Stock actualizado! Nuevo stock: ${response.data.newStock}`
      );

      // Esperamos un momento y luego cerramos y notificamos éxito.
      setTimeout(() => {
        onRefillSuccess();
        onClose();
      }, 1500);
    } catch (err) {
      console.error("Error al reabastecer:", err);
      // Intentar obtener un mensaje de error más específico si es posible
      const errMsg =
        err.response?.data?.error ||
        "Fallo al conectar con el servidor o actualizar stock.";
      setError(errMsg);
    } finally {
      // Si hay éxito, el loading se detiene en el setTimeout, sino se detiene aquí.
      if (!successMessage) {
        setLoading(false);
      }
    }
  };

  // --- COMPONENTE VISUAL (Estilo basado en la captura 2) ---
  return (
    // Fondo de modal (Overlay)
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black backdrop-blur-sm bg-opacity-50 p-4">
      {/* Contenido del Modal (Caja) */}
      <div className="bg-white rounded-xl p-8 shadow-2xl max-w-lg w-full relative">
        {/* Encabezado con Botón de Cierre (X) */}
        <div className="flex justify-between items-start mb-6 border-b pb-3">
          <h2 className="text-2xl font-serif font-bold text-gray-800">
            Reabastecer Stock
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-800 transition p-1"
            aria-label="Cerrar modal"
          >
            {/* Ícono de "X" o Cerrar */}
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              ></path>
            </svg>
          </button>
        </div>

        {/* Mensaje de éxito (si existe) */}
        {successMessage && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4">
            <p className="font-semibold">{successMessage}</p>
          </div>
        )}

        {/* Contenido del formulario */}
        <div className="space-y-4">
          <p className="text-gray-700">
            Stock actual: <strong className="font-bold">{currentStock}</strong>{" "}
            pastillas
          </p>

          <label
            htmlFor="refill-quantity"
            className="block text-sm font-medium text-gray-700"
          >
            Cantidad a agregar (unidades enteras):
          </label>
          <input
            id="refill-quantity"
            type="number"
            value={refillQuantity}
            onChange={(e) => {
              // Permite solo números enteros positivos o vacío
              const value = e.target.value;
              if (/^\d*$/.test(value)) {
                setRefillQuantity(value);
              }
            }}
            onBlur={() => {
              // Asegura que el estado sea un número válido o vacío
              if (refillQuantity !== "") {
                setRefillQuantity(String(parseInt(refillQuantity, 10) || 0));
              }
            }}
            min="0"
            placeholder="Ej: 50"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 transition duration-150 shadow-sm"
            disabled={loading || !!successMessage}
          />

          {error && <p className="text-red-600 text-sm mt-1">{error}</p>}
        </div>

        {/* Botones de Acción */}
        <div className="flex justify-end space-x-4 mt-8">
          {/* Botón Cancelar (Estilo claro con borde) */}
          <button
            onClick={onClose}
            disabled={loading || !!successMessage}
            className="px-6 py-2 rounded-lg text-gray-700 bg-white border border-gray-300 hover:bg-gray-100 transition duration-150 shadow-sm disabled:opacity-50"
          >
            Cancelar
          </button>

          {/* Botón Confirmar (Estilo con gradiente verde/café) */}
          <button
            onClick={handleRefill}
            disabled={loading || !!successMessage}
            className="px-6 py-2 rounded-lg text-white font-semibold transition duration-150 shadow-md 
                       bg-gradient-to-r from-green-600 to-yellow-600 hover:from-green-700 hover:to-yellow-700 
                       focus:ring-2 focus:ring-green-500 focus:ring-opacity-50 disabled:opacity-50"
          >
            {loading ? "Reabasteciendo..." : "Confirmar Reabastecimiento"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RefillModal;
