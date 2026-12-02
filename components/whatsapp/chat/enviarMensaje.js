import { fuego } from "@nandorojo/swr-firestore";

export async function enviarMensajeChat({
  idUsuario,
  nro,
  texto,
  chatId,
  paciente,
}) {
  return fuego.db.collection("whatsapps").add({
    idUsuario,
    nroTelefono: nro,
    tipo: "text",
    mensaje: texto,
    chatId,
    origen: "chat",
    paciente: paciente || null,
    estado: "PENDIENTE",
    fecha: new Date(),
  });
}

const tipoDesdeFile = (file) => {
  const mime = `${file.type || ""}`.toLowerCase();
  if (mime.startsWith("image/")) return "image";
  if (mime.startsWith("audio/")) return "audio";
  if (mime.startsWith("video/")) return "video";
  const ext = `${file.name || ""}`.split(".").pop().toLowerCase();
  if (["jpg", "jpeg", "png", "webp", "gif"].includes(ext)) return "image";
  if (["mp3", "ogg", "wav", "m4a", "aac", "amr"].includes(ext)) return "audio";
  if (["mp4", "3gp", "mov", "webm"].includes(ext)) return "video";
  return "document";
};

const nombreSeguro = (nombre) =>
  `${nombre || "archivo"}`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w.\-]+/g, "_");

export async function enviarArchivoChat({
  idUsuario,
  nro,
  chatId,
  file,
  paciente,
  caption,
}) {
  const tipo = tipoDesdeFile(file);
  const fileName = nombreSeguro(file.name);
  const path = `whatsappChats/${idUsuario}/${chatId}/${Date.now()}_${fileName}`;
  const snap = await fuego.storage().ref().child(path).put(file);
  const link = await snap.ref.getDownloadURL();
  return fuego.db.collection("whatsapps").add({
    idUsuario,
    nroTelefono: nro,
    tipo,
    link,
    filename: file.name,
    mimeType: file.type,
    caption: caption || "",
    mensaje: caption || "",
    chatId,
    origen: "chat",
    paciente: paciente || null,
    estado: "PENDIENTE",
    fecha: new Date(),
  });
}

const CAMPOS_SERVIDOR = [
  "estado",
  "estadoMeta",
  "response",
  "messageId",
  "chatMessageId",
  "error",
  "fecha",
  "fecha_timestamp",
  "timestampEnviando",
  "timestampEnviado",
  "timestampEntregado",
  "timestampLeido",
  "timestampError",
];

export async function reenviarMensajeChat({
  mensaje,
  idUsuario,
  nro,
  chatId,
}) {
  let source = null;
  if (mensaje.whatsappId) {
    const snap = await fuego.db
      .collection("whatsapps")
      .doc(mensaje.whatsappId)
      .get();
    if (snap.exists) source = snap.data();
  }
  if (!source) {
    const q = await fuego.db
      .collection("whatsapps")
      .where("chatMessageId", "==", mensaje.id)
      .limit(1)
      .get();
    if (!q.empty) source = q.docs[0].data();
  }
  if (!source) {
    if (mensaje.tipo !== "text" || !`${mensaje.texto || ""}`.trim())
      throw new Error("No se encontró el mensaje original para reenviar");
    source = { tipo: "text", mensaje: mensaje.texto };
  }

  const payload = { ...source };
  CAMPOS_SERVIDOR.forEach((campo) => delete payload[campo]);

  return fuego.db.collection("whatsapps").add({
    ...payload,
    idUsuario,
    nroTelefono: source.nroTelefono || nro,
    chatId,
    chatMessageId: mensaje.id,
    estado: "PENDIENTE",
    fecha: new Date(),
  });
}

export async function enviarPlantillaChat({
  idUsuario,
  nro,
  chatId,
  templateName,
  parameters,
  paciente,
}) {
  return fuego.db.collection("whatsapps").add({
    idUsuario,
    nroTelefono: nro,
    tipo: "template",
    templateName,
    languageCode: "es",
    parameters: parameters || [],
    chatId,
    origen: "chat",
    paciente: paciente || null,
    mensaje: `[Plantilla ${templateName}]`,
    estado: "PENDIENTE",
    fecha: new Date(),
  });
}
