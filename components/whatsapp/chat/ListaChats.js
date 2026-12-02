import { fuego, useCollection } from "@nandorojo/swr-firestore";
import { useEffect, useMemo, useRef, useState } from "react";
import moment from "moment";
import {
  Avatar,
  Badge,
  Box,
  Icon,
  List,
  ListItemAvatar,
  ListItemButton,
  ListItemText,
  Stack,
  Typography,
} from "@mui/material";
import { getNombrePaciente, getUltimos10, soloDigitos } from "./chatUtils";

const iniciales = (nombre) =>
  `${nombre || "?"}`
    .trim()
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

const formatearUltimo = (texto) => {
  const t = `${texto || ""}`.trim();
  if (!t) return { icon: null, label: "" };
  let m;
  if ((m = t.match(/^\[Plantilla\s*(.*?)\]$/i)))
    return {
      icon: "fas fa-list-alt",
      label: m[1] ? `Plantilla: ${m[1]}` : "Plantilla",
    };
  if ((m = t.match(/^Reaccionó con (.+)$/i)))
    return { icon: "fas fa-heart", label: `Reaccionó ${m[1]}` };
  if (t === "[reaction]") return { icon: "fas fa-heart", label: "Reacción" };
  if (t === "Reacción eliminada")
    return { icon: "fas fa-heart-broken", label: "Reacción eliminada" };
  if (t === "[imagen]") return { icon: "fas fa-image", label: "Imagen" };
  if (t === "[audio]") return { icon: "fas fa-microphone", label: "Audio" };
  if (t === "[video]") return { icon: "fas fa-video", label: "Video" };
  if (t === "[sticker]") return { icon: "fas fa-sticky-note", label: "Sticker" };
  if (t === "[ubicación]" || t === "[ubicacion]")
    return { icon: "fas fa-map-marker-alt", label: "Ubicación" };
  if (t === "[contacto]") return { icon: "fas fa-address-card", label: "Contacto" };
  if ((m = t.match(/^\[documento\]\s*(.*)$/i)))
    return {
      icon: "fas fa-file-alt",
      label: m[1] ? `Documento: ${m[1]}` : "Documento",
    };
  return { icon: null, label: t };
};

const formatFechaLista = (ms) => {
  if (!ms) return "";
  const m = moment(ms);
  if (m.isSame(moment(), "day")) return m.format("HH:mm");
  if (m.isSame(moment().subtract(1, "day"), "day")) return "Ayer";
  if (m.isSame(moment(), "year")) return m.format("DD/MM");
  return m.format("DD/MM/YY");
};

export default function ListaChats({ idUsuario, seleccionId, onSelect }) {
  const { data: chats } = useCollection("whatsappChats", {
    listen: true,
    where: [["idUsuario", "==", idUsuario]],
  });
  const [resueltos, setResueltos] = useState({});
  const enProceso = useRef({});

  const ordenados = useMemo(
    () =>
      [...(chats || [])].sort(
        (a, b) =>
          (b.fecha_ultimo_timestamp || 0) - (a.fecha_ultimo_timestamp || 0)
      ),
    [chats]
  );

  // Resolver paciente por últimos dígitos cuando el chat no lo trae
  useEffect(() => {
    (ordenados || []).forEach(async (chat) => {
      if (
        chat.paciente ||
        resueltos[chat.nro] !== undefined ||
        enProceso.current[chat.nro] ||
        !idUsuario
      )
        return;
      enProceso.current[chat.nro] = true;
      try {
        const cand = [getUltimos10(chat.nro), soloDigitos(chat.nro)].filter(
          Boolean
        );
        const snap = await fuego.db
          .collection("pacientes")
          .where("telefono", "in", cand)
          .limit(5)
          .get();
        let found = null;
        snap.forEach((d) => {
          const p = d.data();
          if (!found && (!p.idUsuario || p.idUsuario === idUsuario))
            found = { id: d.id, nombre: p.nombre, apellido: p.apellido };
        });
        setResueltos((prev) => ({ ...prev, [chat.nro]: found }));
      } catch (e) {
        setResueltos((prev) => ({ ...prev, [chat.nro]: null }));
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ordenados, idUsuario]);

  const nombreDe = (chat) => {
    if (chat.paciente) return getNombrePaciente(chat);
    const r = resueltos[chat.nro];
    if (r) return `${r.apellido || ""} ${r.nombre || ""}`.trim();
    return chat.nombre || chat.nro || "Contacto";
  };
  const esPaciente = (chat) => !!chat.paciente || !!resueltos[chat.nro];

  return (
    <Box sx={{ overflowY: "auto", height: "100%" }}>
      {(!ordenados || ordenados.length === 0) && (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ p: 2, display: "block" }}
        >
          No hay conversaciones todavía.
        </Typography>
      )}
      <List dense disablePadding>
        {ordenados.map((chat) => {
          const nombre = nombreDe(chat);
          const activo = seleccionId === chat.id;
          const ultimo = formatearUltimo(chat.ultimoMensaje);
          return (
            <ListItemButton
              key={chat.id}
              selected={activo}
              onClick={() => onSelect(chat)}
              sx={{ alignItems: "flex-start", py: 1 }}
            >
              <ListItemAvatar>
                <Badge
                  overlap="circular"
                  badgeContent={
                    esPaciente(chat) ? (
                      <Icon
                        className="fas fa-user-check"
                        sx={{ fontSize: 9, color: "#25D366" }}
                      />
                    ) : null
                  }
                  anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                >
                  <Avatar sx={{ bgcolor: "primary.main", width: 36, height: 36 }}>
                    {iniciales(nombre)}
                  </Avatar>
                </Badge>
              </ListItemAvatar>
              <ListItemText
                primary={
                  <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
                    <Typography variant="body2" fontWeight="bold" noWrap>
                      {nombre}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatFechaLista(chat.fecha_ultimo_timestamp)}
                    </Typography>
                  </Box>
                }
                secondary={
                  <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
                    <Stack
                      direction="row"
                      spacing={0.5}
                      alignItems="center"
                      sx={{ maxWidth: 150, minWidth: 0 }}
                    >
                      {ultimo.icon && (
                        <Icon
                          className={ultimo.icon}
                          sx={{ fontSize: 11, color: "text.secondary" }}
                        />
                      )}
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        noWrap
                      >
                        {ultimo.label || chat.nro}
                      </Typography>
                    </Stack>
                    {chat.noLeidos > 0 && (
                      <Badge color="success" badgeContent={chat.noLeidos} />
                    )}
                  </Box>
                }
              />
            </ListItemButton>
          );
        })}
      </List>
    </Box>
  );
}
