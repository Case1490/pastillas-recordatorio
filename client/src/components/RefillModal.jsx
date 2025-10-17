import { useState } from "react";
import axios from "axios";

const RefillModal = ({
  pastillaId,
  currentStock,
  onClose,
  onRefillSuccess,
}) => {
  const [refillQuantity, setRefillQuantity] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleRefill = async () => {
    if (refillQuantity <= 0 || !Number.isInteger(refillQuantity)) {
      setError("La cantidad debe ser un número entero positivo.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      // POST /api/pastillas/refill
      const response = await axios.post("/api/pastillas/refill", {
        pastilla_id: pastillaId,
        cantidad: refillQuantity,
      });

      alert(`Stock actualizado. Nuevo stock: ${response.data.newStock}`);
      onRefillSuccess(); // Llama a la función en App para recargar el estado
      onClose(); // Cierra el modal
    } catch (err) {
      console.error("Error al reabastecer:", err);
      setError("Fallo al conectar con el servidor o actualizar stock.");
    } finally {
      setLoading(false);
    }
  };

  const modalStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  };

  const contentStyle = {
    backgroundColor: "white",
    padding: "30px",
    borderRadius: "10px",
    boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
    maxWidth: "400px",
    width: "90%",
  };

  return (
    <div style={modalStyle}>
      <div style={contentStyle}>
        <h2 style={{ borderBottom: "2px solid #ccc", paddingBottom: "10px" }}>
          Reabastecer Stock
        </h2>
        <p>
          Stock actual: <strong>{currentStock}</strong> pastillas
        </p>

        <label style={{ display: "block", margin: "15px 0 5px" }}>
          Cantidad a agregar (unidades enteras):
        </label>
        <input
          type="number"
          value={refillQuantity}
          onChange={(e) => {
            // Solo permite números enteros positivos
            const value = e.target.value;
            if (/^\d*$/.test(value)) {
              setRefillQuantity(value);
            }
          }}
          onBlur={(e) => setRefillQuantity(parseInt(e.target.value) || 0)} // Asegura que el estado sea 0 si está vacío al salir
          min="0"
          style={{
            width: "100%",
            padding: "10px",
            borderRadius: "5px",
            border: "1px solid #ccc",
            marginBottom: "15px",
          }}
          disabled={loading}
        />

        {error && <p style={{ color: "red", marginBottom: "10px" }}>{error}</p>}

        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <button
            onClick={handleRefill}
            disabled={loading}
            style={{
              padding: "10px 20px",
              backgroundColor: "#28a745",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            {loading ? "Reabasteciendo..." : "Confirmar Reabastecimiento"}
          </button>
          <button
            onClick={onClose}
            disabled={loading}
            style={{
              padding: "10px 20px",
              backgroundColor: "#6c757d",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
};

export default RefillModal;
