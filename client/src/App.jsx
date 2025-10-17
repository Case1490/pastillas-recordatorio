import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import StockInfo from "./components/StockInfo";
import TakeCard from "./components/TakeCard";
import RefillModal from "./components/RefillModal";

function App() {
  const [takeStatus, setTakeStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRefillModalOpen, setIsRefillModalOpen] = useState(false);

  const fetchTakeStatus = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get("/api/tomas/estado");
      const data = Array.isArray(response.data)
        ? response.data[0]
        : response.data;
      setTakeStatus(data);
      setError(null);
    } catch (error) {
      console.error("Error al obtener el estado:", error);
      setError(
        "Error al cargar el estado de tomas. Asegúrese que el servidor esté corriendo."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTakeStatus();
  }, [fetchTakeStatus]);

  const handleMarkTake = async (pastilla_id, hora_programada) => {
    try {
      await axios.post("/api/tomas/marcar", { pastilla_id, hora_programada });
      alert(
        `Toma de las ${hora_programada} marcada exitosamente! Stock actualizado.`
      );

      //Vuelve a cargar el estado para actualizar la interfaz
      fetchTakeStatus();
    } catch (error) {
      alert("Error al marcar la toma.");
      console.error("Error al marcar la toma:", error);
    }
  };

  if (loading)
    return <div style={{ padding: "20px" }}>Cargando estado diario...</div>;
  if (error)
    return <div style={{ color: "red", padding: "20px" }}>{error}</div>;

  // Usamos el primer elemento del array que devuelve la API
  const status = takeStatus;

  // Si no hay pastilla (por la consulta), muestra un mensaje
  if (!status || !status.pastilla_id)
    return (
      <div style={{ padding: "20px" }}>
        No se pudo obtener información de la pastilla.
      </div>
    );
  return (
    <div className="w-[95%] sm:w-5/6 m-auto text-center p-4 sm:p-10">
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">
        Recordatorio de pastilla: {status.nombre}
      </h1>

      <StockInfo
        stockActual={status.stock_actual}
        umbralAlerta={status.umbral_alerta}
        onRefillClick={() => setIsRefillModalOpen(true)} // <-- Función para abrir el modal
      />

      <h2 className="font-bold text-2xl mb-3 bg-[#4ADE80] inline-block px-3 py-2 rounded-full text-white">
        Tomas del Día
      </h2>
      <div className="grid">
        <TakeCard
          time="08:00:00"
          isTaken={status.tomada_am}
          onMarkTake={handleMarkTake}
          pastillaId={status.pastilla_id}
          horaRealToma={status.hora_toma_am}
        />

        <TakeCard
          time="20:00:00"
          isTaken={status.tomada_pm}
          onMarkTake={handleMarkTake}
          pastillaId={status.pastilla_id}
          horaRealToma={status.hora_toma_pm}
        />
      </div>

      {/* Renderizar el Modal de Reabastecimiento si el estado es true */}
      {isRefillModalOpen && (
        <RefillModal
          pastillaId={status.pastilla_id}
          currentStock={status.stock_actual}
          onClose={() => setIsRefillModalOpen(false)}
          onRefillSuccess={fetchTakeStatus} // Recarga los datos al reabastecer
        />
      )}
    </div>
  );
}

export default App;
