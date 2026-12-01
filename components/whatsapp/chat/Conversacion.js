import { fuego, useCollection, useDocument } from "@nandorojo/swr-firestore";
import { useEffect, useRef, useState } from "react";
import moment from "moment";
import {
  Box,
  Button,
  CircularProgress,
  Icon,
  IconButton,
  InputBase,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import DialogContenido from "@components/forms/dialogContenido";
import { enviarMensajeChat, enviarPlantillaChat } from "./enviarMensaje";
import AsignarPacienteDialog from "./AsignarPacienteDialog";
import { getNombrePaciente } from "./chatUtils";

const estadoIcon = (estado) => {
  switch (estado) {
    case "ENVIANDO":
      return { icon: "fas fa-clock", color: "text.disabled", title: "Enviando" };
    case "ENVIADO":
      return { icon: "fas fa-check", color: "text.secondary", title: "Enviado" };
    case "ENTREGADO":
      return {
        icon: "fas fa-check-double",
        color: "text.secondary",
        title: "Entregado",
      };
    case "LEIDO":
      return {
        icon: "fas fa-check-double",
        color: "#34b7f1",
        title: "Leído",
      };
    case "ERROR":
      return { icon: "fas fa-exclamation-circle", color: "error.main", title: "Error" };
    default:
      return { icon: "fas fa-clock", color: "text.disabled", title: estado };
  }
};

export default function Conversacion({
  idUsuario,
  chatId,
  nro,
  titulo,
  paciente,
  chat,
}) {
  const { data: mensajes } = useCollection(
    `whatsappChats/${chatId}/mensajes`,
    { listen: true, orderBy: ["fecha_timestamp", "asc"] }
  );
  const { data: chatLive } = useDocument(`whatsappChats/${chatId}`, {
    listen: true,
  });
  const chatData = chatLive || chat || {};
  const [openAsignar, setOpenAsignar] = useState(false);
  const [texto, setTexto] = useState("");
  const [sending, setSending] = useState(false);
  const [openPlantilla, setOpenPlantilla] = useState(false);
  const [plantillaNombre, setPlantillaNombre] = useState("");
  const [plantillaParams, setPlantillaParams] = useState("");
  const bottomRef = useRef();
  const totalMensajes = mensajes ? mensajes.length : 0;

  useEffect(() => {
    if (bottomRef.current) bottomRef.current.scrollIntoView({ behavior: "smooth" });
  }, [totalMensajes]);

  useEffect(() => {
    if (chatId)
      fuego.db
        .collection("whatsappChats")
        .doc(chatId)
        .update({ noLeidos: 0 })
        .catch(() => {});
  }, [chatId, totalMensajes]);

  const dentroVentana = chatData.ultimoInbound
    ? Date.now() - chatData.ultimoInbound < 24 * 60 * 60 * 1000
    : false;
  const nombreMostrar = chatData.paciente
    ? getNombrePaciente(chatData)
    : titulo;

  const enviar = async () => {
    const t = `${texto}`.trim();
    if (!t) return;
    setSending(true);
    try {
      await enviarMensajeChat({ idUsuario, nro, texto: t, chatId, paciente });
      setTexto("");
    } catch (e) {
      console.log("error enviando chat", e);
    } finally {
      setSending(false);
    }
  };

  const enviarPlantilla = async () => {
    if (!plantillaNombre.trim()) return;
    const parameters = plantillaParams
      .split("\n")
      .map((p) => p.trim())
      .filter((p) => p !== "");
    setSending(true);
    try {
      await enviarPlantillaChat({
        idUsuario,
        nro,
        chatId,
        templateName: plantillaNombre.trim(),
        parameters,
        paciente,
      });
      setOpenPlantilla(false);
      setPlantillaNombre("");
      setPlantillaParams("");
    } catch (e) {
      console.log("error enviando plantilla", e);
    } finally {
      setSending(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      enviar();
    }
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Box
        sx={{
          p: 1.5,
          borderBottom: "1px solid",
          borderColor: "divider",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <Icon className="fab fa-whatsapp" sx={{ color: "#25D366", fontSize: 22 }} />
          <Box>
            <Typography variant="subtitle1" fontWeight="bold">
              {nombreMostrar}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {nro}
            </Typography>
          </Box>
        </Stack>
        <Stack direction="row" spacing={1}>
          {!chatData.paciente && (
            <Button
              size="small"
              variant="outlined"
              color="secondary"
              onClick={() => setOpenAsignar(true)}
            >
              <Icon sx={{ mr: 1 }} className="fas fa-user-plus" />
              Asignar paciente
            </Button>
          )}
          <Button size="small" variant="outlined" onClick={() => setOpenPlantilla(true)}>
            <Icon sx={{ mr: 1 }} className="fas fa-list" />
            Plantilla
          </Button>
        </Stack>
      </Box>

      {!dentroVentana && (
        <Box sx={{ bgcolor: "warning.light", px: 2, py: 0.75 }}>
          <Typography variant="caption" color="warning.dark">
            Fuera de la ventana de 24 h: para iniciar la conversación usá una
            plantilla aprobada.
          </Typography>
        </Box>
      )}

      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          p: 2,
          bgcolor: "#efeae2",
          backgroundImage:
            "url(https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png)",
          backgroundRepeat: "repeat",
          backgroundSize: "auto",
        }}
      >
        {(mensajes || []).map((m) => {
          const inMsg = m.direccion === "IN";
          const est = estadoIcon(m.estado);
          return (
            <Box
              key={m.id}
              sx={{
                display: "flex",
                justifyContent: inMsg ? "flex-start" : "flex-end",
                mb: 0.5,
              }}
            >
              <Box
                sx={{
                  maxWidth: "78%",
                  bgcolor: inMsg ? "#ffffff" : "#dcf8c6",
                  borderRadius: 2,
                  px: 1.25,
                  py: 0.75,
                  boxShadow: "0 1px 0.5px rgba(0,0,0,0.13)",
                }}
              >
                <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                  {m.texto}
                </Typography>
                <Stack
                  direction="row"
                  spacing={0.5}
                  justifyContent="flex-end"
                  alignItems="center"
                  sx={{ mt: 0.25 }}
                >
                  <Typography variant="caption" color="text.secondary">
                    {m.fecha_timestamp ? moment(m.fecha_timestamp).format("HH:mm") : ""}
                  </Typography>
                  {!inMsg && (
                    <Tooltip title={est.title}>
                      <Icon className={est.icon} sx={{ fontSize: 13, color: est.color }} />
                    </Tooltip>
                  )}
                </Stack>
              </Box>
            </Box>
          );
        })}
        <div ref={bottomRef} />
      </Box>

      <Box
        sx={{
          p: 1,
          borderTop: "1px solid",
          borderColor: "divider",
          display: "flex",
          alignItems: "flex-end",
          gap: 1,
        }}
      >
        <TextField
          fullWidth
          multiline
          maxRows={4}
          size="small"
          placeholder="Escribí un mensaje..."
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={onKeyDown}
        />
        <Button
          variant="contained"
          disabled={sending || !`${texto}`.trim()}
          onClick={enviar}
        >
          {sending ? (
            <CircularProgress size={18} color="inherit" />
          ) : (
            <Icon className="fas fa-paper-plane" />
          )}
        </Button>
      </Box>

      <DialogContenido
        titulo="Enviar plantilla"
        open={openPlantilla}
        setOpen={setOpenPlantilla}
        maxWidth="sm"
        fullWidth
      >
        <Stack spacing={2} sx={{ p: 1 }}>
          <TextField
            label="Nombre de plantilla (aprobada en Meta)"
            value={plantillaNombre}
            onChange={(e) => setPlantillaNombre(e.target.value)}
            size="small"
          />
          <TextField
            label="Parámetros del cuerpo (uno por línea)"
            value={plantillaParams}
            onChange={(e) => setPlantillaParams(e.target.value)}
            size="small"
            multiline
            minRows={3}
          />
          <Button
            variant="contained"
            disabled={sending || !plantillaNombre.trim()}
            onClick={enviarPlantilla}
          >
            Enviar plantilla
          </Button>
        </Stack>
      </DialogContenido>

      <AsignarPacienteDialog
        open={openAsignar}
        setOpen={setOpenAsignar}
        chatId={chatId}
      />
    </Box>
  );
}
