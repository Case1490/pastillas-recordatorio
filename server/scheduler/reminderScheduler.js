import schedule from "node-schedule";
import dotenv from "dotenv";
import { sendEmail } from "../services/notificationService.js";
import db from "../config/db.js";

dotenv.config();

// Función que verifica si la toma ya fue marcada
const checkTomaStatus = async (pastillaId, horaProgramada) => {
  try {
    const query = `
            SELECT tomada
            FROM Tomas
            WHERE pastilla_id = ? 
            AND fecha_toma = CURDATE()
            AND hora_programada = ?
        `;
    // Ejecutamos la consulta a MySQL
    const [rows] = await db.query(query, [pastillaId, horaProgramada]);

    // Si hay una fila y 'tomada' es 1 (o true), significa que ya se marcó.
    return rows.length > 0 && rows[0].tomada === 1;
  } catch (error) {
    console.error(
      "Error al verificar el estado de la toma en la DB:",
      error.message
    );
    return false;
  }
};

/**
 * Envía un recordatorio de pastilla si la toma no ha sido marcada.
 * @param {string} timeSlot - 'mañana' o 'noche'
 * @param {string} horaProgramada - '08:00:00' o '20:00:00'
 */
const sendPillReminder = async (timeSlot, horaProgramada) => {
  const pastillaId = 1; // HARDCODEADO: Asumiendo la pastilla principal (ID 1)
  const pillName = "Pastilla Importante"; // Nombre de la pastilla

  // 1. Verificar si la toma ya fue realizada
  const isTaken = await checkTomaStatus(pastillaId, horaProgramada);

  if (isTaken) {
    console.log(
      `[Scheduler] Toma de la ${timeSlot} ya marcada. No se envía recordatorio.`
    );
    return;
  }

  // 2. Definir el contenido del correo
  const recipientEmail = process.env.EMAIL_USER; // Usamos el correo del usuario configurado
  const subject = `💊 Recordatorio de Pastilla - Turno de la ${timeSlot.toUpperCase()}`;
  const html = `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ffcc00; border-left: 5px solid #ffcc00; border-radius: 4px;">
            <h2 style="color: #333;">¡Es hora de tomar tu ${pillName}!</h2>
            <p>Por favor, toma tu pastilla de la ${timeSlot}.</p>
            <p style="font-size: 1.1em; font-weight: bold; color: #cc0000;">Hora programada: ${horaProgramada}</p>
            <p>No olvides marcarla como tomada en la aplicación.</p>
        </div>
    `;

  // 3. Enviar el correo
  await sendEmail(recipientEmail, subject, html);
  console.log(
    `[Scheduler] Recordatorio de la ${timeSlot} enviado a ${recipientEmail}`
  );
};

/**
 * Inicializa y programa todos los trabajos (jobs) de recordatorio.
 */
export const startReminders = () => {
  // Recordatorio de la mañana: Todos los días a las 8:00 AM (0 minutos, 8 horas, cualquier día del mes, cualquier mes, cualquier día de la semana)
  schedule.scheduleJob("0 8 * * *", () => {
    console.log("[Scheduler] Ejecutando recordatorio de la mañana...");
    sendPillReminder("mañana", "08:00:00");
  });

  // Recordatorio de la noche: Todos los días a las 8:00 PM (0 minutos, 20 horas)
  schedule.scheduleJob("0 20 * * *", () => {
    console.log("[Scheduler] Ejecutando recordatorio de la noche...");
    sendPillReminder("noche", "20:00:00");
  });

  console.log(
    "[Scheduler] Tareas de recordatorio de 8 AM y 8 PM inicializadas."
  );
};
