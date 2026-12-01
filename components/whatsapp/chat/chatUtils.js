export const soloDigitos = (n) => `${n || ""}`.replace(/\D/g, "");

export const normalizarNro = (nro) => {
  let t = soloDigitos(nro);
  if (!t) return "";
  if (t.startsWith("15")) t = t.slice(2);
  if (t.startsWith("54")) return t;
  if (t.length === 10) return `549${t}`;
  return t;
};

export const getChatId = (idUsuario, nro) =>
  `${idUsuario}_${normalizarNro(nro)}`;

export const getUltimos10 = (nro) => soloDigitos(nro).slice(-10);

export const getNombrePaciente = (chat) => {
  const p = chat?.paciente;
  if (p && (p.apellido || p.nombre))
    return `${p.apellido || ""} ${p.nombre || ""}`.trim();
  return chat?.nombre || chat?.nro || "Contacto";
};
