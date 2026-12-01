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
