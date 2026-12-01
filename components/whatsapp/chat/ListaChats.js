import { useCollection } from "@nandorojo/swr-firestore";
import { useMemo } from "react";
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
  Typography,
} from "@mui/material";
import { getNombrePaciente } from "./chatUtils";

const iniciales = (nombre) =>
  `${nombre || "?"}`
    .trim()
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export default function ListaChats({ idUsuario, seleccionId, onSelect }) {
  const { data: chats } = useCollection("whatsappChats", {
    listen: true,
    where: [["idUsuario", "==", idUsuario]],
  });

  const ordenados = useMemo(
    () =>
      [...(chats || [])].sort(
        (a, b) =>
          (b.fecha_ultimo_timestamp || 0) - (a.fecha_ultimo_timestamp || 0)
      ),
    [chats]
  );

  return (
    <Box sx={{ overflowY: "auto", height: "100%" }}>
      {(!ordenados || ordenados.length === 0) && (
        <Typography variant="caption" color="text.secondary" sx={{ p: 2, display: "block" }}>
          No hay conversaciones todavía.
        </Typography>
      )}
      <List dense disablePadding>
        {ordenados.map((chat) => {
          const nombre = getNombrePaciente(chat);
          const activo = seleccionId === chat.id;
          return (
            <ListItemButton
              key={chat.id}
              selected={activo}
              onClick={() => onSelect(chat)}
              sx={{ alignItems: "flex-start", py: 1 }}
            >
              <ListItemAvatar>
                <Badge
                  color="success"
                  overlap="circular"
                  badgeContent={<Icon className="fab fa-whatsapp" sx={{ fontSize: 10 }} />}
                  anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                >
                  <Avatar sx={{ bgcolor: "primary.main", width: 40, height: 40 }}>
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
                      {chat.fecha_ultimo_timestamp
                        ? moment(chat.fecha_ultimo_timestamp).format("HH:mm")
                        : ""}
                    </Typography>
                  </Box>
                }
                secondary={
                  <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
                    <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 180 }}>
                      {chat.ultimoMensaje || chat.nro}
                    </Typography>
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
