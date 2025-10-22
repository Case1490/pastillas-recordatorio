import { Pill, AlertTriangle, RefreshCw } from "lucide-react";

// Se agrega onRefillClick para abrir el modal
const StockInfo = ({ stockActual, umbralAlerta, onRefillClick }) => {
  const stock = Number(stockActual) || 0;
  const stockNormalColor = "#4ADE80"; // Verde menta
  const stockAlertColor = "#F87171"; // Rojo suave

  // Lógica de colores y estados
  const isAlert = stockActual <= umbralAlerta;
  const stockStatus = isAlert ? "Bajo" : "Normal";
  const stockColor = isAlert ? stockAlertColor : stockNormalColor;

  // Calculamos el porcentaje de stock (asumiendo 50 pastillas como stock máximo para la barra, ajusta si es necesario)
  const maxStockVisual = 50;
  const stockPercentage = Math.min(100, (stockActual / maxStockVisual) * 100);

  // Lógica de días estimados (asumiendo 1 pastilla al día, o 2 dosis de 0.5)
  const diasEstimados = Math.floor(stockActual / 1);

  return (
    <div className="bg-white shadow-xl rounded-xl p-6 mb-8 border border-gray-100">
      {/* Encabezado y Botón de Reabastecer */}
      <div className="flex flex-col items-center space-y-6 sm:space-y-0 sm:flex-row justify-between sm:items-start mb-4">
        <div className="flex items-center space-x-3">
          <Pill className="text-lime-600 w-8 h-8" />
          <div>
            <h3 className="text-lg font-semibold text-gray-800">
              Stock de Pastillas
            </h3>
            <p
              className={`text-sm font-medium ${
                isAlert ? "text-red-500" : "text-lime-600"
              }`}
            >
              {stockStatus}
            </p>
          </div>
        </div>
        <button
          onClick={onRefillClick}
          className="flex items-center space-x-2 bg-lime-600 hover:bg-lime-700 text-white font-bold py-2 px-4 rounded-full shadow-md transition duration-200"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Reabastecer</span>
        </button>
      </div>

      {/* Información principal de Stock */}
      <div className="mt-6 flex flex-col space-y-6 sm:space-y-0 sm:flex-row items-center justify-between">
        <div className="flex flex-col">
          <span
            className="text-5xl font-extrabold"
            style={{ color: stockColor }}
          >
            {stock % 1 === 0 ? stock : stock.toFixed(1)}
          </span>
          <span className="text-sm text-gray-500">pastillas</span>
        </div>
        <p className="text-sm text-gray-600 max-w-xs">
          {isAlert ? (
            <span className="flex items-center text-red-500 font-semibold">
              <AlertTriangle className="w-4 h-4 mr-1" /> ¡ALERTA! Stock bajo.
              Comprar más.
            </span>
          ) : (
            "Stock en buen nivel"
          )}
        </p>
      </div>

      {/* Barra de Progreso */}
      <div className="mt-6">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>Nivel de Stock</span>
          <span>{stockPercentage.toFixed(0)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="h-2 rounded-full transition-all duration-500"
            style={{
              width: `${stockPercentage}%`,
              backgroundImage: isAlert
                ? `linear-gradient(to right, #FCA5A5, #EF4444)` // Tonos de rojo
                : `linear-gradient(to right, #86EFAC, #16A34A)`, // Tonos de verde
            }}
          ></div>
        </div>
      </div>

      {/* Métricas Inferiores */}
      <div className="mt-6 pt-4 border-t border-gray-200 grid grid-cols-2 gap-4">
        <div className="bg-gray-50 p-3 rounded-lg">
          <span className="text-xs font-medium text-gray-500">
            Umbral de Alerta
          </span>
          <p className="text-xl font-bold text-gray-800">{umbralAlerta}</p>
        </div>

        <div className="bg-gray-50 p-3 rounded-lg">
          <span className="text-xs font-medium text-gray-500">
            Días Estimados
          </span>
          <p className="text-xl font-bold text-gray-800">{diasEstimados}d</p>
        </div>
      </div>
    </div>
  );
};

export default StockInfo;
