import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

// Obtener la lista de destinatarios del archivo .env. Si no existe, usa solo el EMAIL_USER.
const RECIPIENT_LIST = process.env.ALERT_RECIPIENTS
  ? process.env.ALERT_RECIPIENTS.split(",")
      .map((email) => email.trim())
      .filter((email) => email)
  : [process.env.EMAIL_USER];

// 1. Configurar el transporte (cómo se envía el correo)
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SERVICE_HOST,
  port: process.env.EMAIL_SERVICE_PORT,
  secure: true, // true para 465, false para otros puertos (como 587)
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
  tls: {
    // Ignorar errores de certificado (útil en entornos de desarrollo)
    rejectUnauthorized: false,
  },
});

/**
 * Función genérica para enviar un correo electrónico.
 * @param {string} to - Destinatario(s) del correo (separados por coma).
 * @param {string} subject - Asunto del correo.
 * @param {string} htmlContent - Contenido del correo en formato HTML.
 */
export const sendEmail = async (to, subject, htmlContent) => {
  try {
    const mailOptions = {
      from: `"Recordatorio Pastillero" <${process.env.EMAIL_USER}>`,
      to: to, // Puede ser una cadena de correos separados por coma
      subject: subject,
      html: htmlContent,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Correo enviado: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error("Error al enviar el correo:", error.message);
    return false;
  }
};

/**
 * Envía una alerta de stock bajo a la lista de destinatarios configurada (RECIPIENT_LIST).
 * @param {string} pastillaNombre
 * @param {number} stockActual
 * @param {number} umbralAlerta
 */
export const sendStockAlertEmail = async (
  pastillaNombre,
  stockActual,
  umbralAlerta
) => {
  const subject = `⚠️ ALERTA DE STOCK BAJO: ${pastillaNombre}`;
  const html = `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #dc3545; border-radius: 8px; background-color: #f8d7da;">
            <h2 style="color: #721c24;">¡Advertencia Urgente de Stock!</h2>
            <p style="font-size: 1.1em;">El stock de la pastilla <strong>${pastillaNombre}</strong> ha caído por debajo del umbral de seguridad.</p>
            <ul>
                <li><strong>Stock Actual:</strong> ${stockActual} pastillas</li>
                <li><strong>Umbral de Alerta:</strong> ${umbralAlerta} pastillas</li>
            </ul>
            <p>Por favor, organice la compra o el reabastecimiento de inmediato.</p>
            <p style="font-size: 0.8em; color: #777;">Este es un mensaje automático. No responder a este correo.</p>
        </div>
    `;

  // Unir la lista de destinatarios con coma para el campo 'to'
  const recipients = RECIPIENT_LIST.join(", ");

  return await sendEmail(
    recipients, // Usar la lista de destinatarios
    subject,
    html
  );
};

/**
 * Envía un correo de prueba para verificar la configuración.
 */
export const sendTestEmail = async () => {
  const html = `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ccc; border-radius: 8px;">
            <h2 style="color: #4CAF50;">✅ ¡Configuración de Correo Exitosa!</h2>
            <p>Este es un correo de prueba enviado desde tu aplicación Pastillero usando Nodemailer.</p>
            <p>Se envió a los destinatarios: <strong>${RECIPIENT_LIST.join(
              ", "
            )}</strong></p>
            <p>Si recibiste esto, el servicio SMTP está configurado correctamente.</p>
        </div>
    `;

  // El correo de prueba se enviará a todos los destinatarios configurados.
  const recipients = RECIPIENT_LIST.join(", ");

  if (recipients) {
    await sendEmail(recipients, "Prueba de Configuración Nodemailer", html);
  } else {
    console.error(
      "No se puede enviar correo de prueba: EMAIL_USER no está definido en .env"
    );
  }
};
