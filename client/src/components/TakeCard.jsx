import React, { useCallback } from "react";
import { CheckCircle, Clock } from "lucide-react";

const TakeCard = ({ time, isTaken, onMarkTake, pastillaId, horaRealToma }) => {
  const isMorning = time === "08:00:00";
  const timeDisplay = isMorning ? "8:00 AM" : "8:00 PM";
  const statusText = isTaken ? "Tomada" : "Pendiente";

  const handleMark = useCallback(() => {
    // Llama a la función que maneja la lógica de la API
    onMarkTake(pastillaId, time);
  }, [pastillaId, time, onMarkTake]);

  // Clases condicionales de Tailwind
  const cardClasses = isTaken
    ? "bg-lime-50 border-lime-300 hover:border-lime-400"
    : "bg-white border-gray-300 hover:border-blue-400";

  const statusClasses = isTaken
    ? "bg-lime-100 text-lime-700"
    : "bg-gray-200 text-gray-700";

  const buttonClasses =
    "bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-full shadow-lg transition duration-300 transform hover:scale-105 w-full";

  // Convertir horaRealToma a un formato legible si existe
  let horaRegistrada = null;
  if (isTaken && horaRealToma) {
    // Si horaRealToma es un string de fecha/hora, usarlo. Si no, asumir que es solo la hora (HH:MM:SS)
    try {
      // Intentamos parsear como fecha completa
      const date = new Date(horaRealToma);
      if (!isNaN(date)) {
        // Formato para hora local
        horaRegistrada = date.toLocaleTimeString("es-ES", {
          hour: "2-digit",
          minute: "2-digit",
        });
      } else {
        // Si falla, asumimos que es un string de hora simple
        horaRegistrada = horaRealToma.slice(0, 5);
      }
    } catch (e) {
      console.log(e);
      horaRegistrada = horaRealToma.slice(0, 5);
    }
  }

  return (
    <div
      className={`p-6 m-2 rounded-xl shadow-lg border-2 flex flex-col justify-between min-h-[180px] ${cardClasses} transition-all duration-300`}
      style={{ flexBasis: "48%" }} // Asegura que se vean bien lado a lado
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-extrabold text-gray-800">{timeDisplay}</h3>
        <span
          className={`px-3 py-1 text-xs font-semibold rounded-full ${statusClasses}`}
        >
          {statusText}
        </span>
      </div>

      <div className="flex-grow">
        <div className="flex items-center text-gray-600 mb-2">
          <Clock className="w-4 h-4 mr-2" />
          <span className="font-medium">Hora Programada: {timeDisplay}</span>
        </div>

        {isTaken && horaRegistrada && (
          <div className="flex items-center text-lime-600">
            <CheckCircle className="w-4 h-4 mr-2" />
            <span className="text-sm font-semibold">
              Registrada a las: {horaRegistrada}
            </span>
          </div>
        )}
      </div>

      <div className="mt-4">
        {!isTaken ? (
          <button onClick={handleMark} className={buttonClasses}>
            Marcar como Tomada
          </button>
        ) : (
          <div className="text-center text-lime-700 font-bold flex items-center justify-center space-x-2">
            <CheckCircle className="w-5 h-5" />
            <span>¡Toma Completada!</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default TakeCard;
