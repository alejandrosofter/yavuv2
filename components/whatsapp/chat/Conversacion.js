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
import {
  enviarMensajeChat,
  enviarPlantillaChat,
  enviarArchivoChat,
  reenviarMensajeChat,
} from "./enviarMensaje";
import AsignarPacienteDialog from "./AsignarPacienteDialog";
import { getNombrePaciente } from "./chatUtils";

const esMedia = (tipo) =>
  ["image", "sticker", "audio", "video", "document"].includes(tipo);

const esPlaceholder = (texto) => {
  const t = `${texto || ""}`.trim();
  if (!t) return true;
  return (
    ["[imagen]", "[audio]", "[video]", "[sticker]", "[documento]"].includes(t) ||
    t.startsWith("[documento]")
  );
};

const estadoIcon = (estado, error) => {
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
      return {
        icon: "fas fa-exclamation-circle",
        color: "error.main",
        title: error || "Error",
      };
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
  const [imagenDialog, setImagenDialog] = useState(null);
  const [subiendoArchivo, setSubiendoArchivo] = useState(false);
  const [reenviandoId, setReenviandoId] = useState(null);
  const fileRef = useRef();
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

  const subirArchivo = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setSubiendoArchivo(true);
    try {
      await enviarArchivoChat({ idUsuario, nro, chatId, file, paciente });
    } catch (err) {
      console.log("error enviando archivo", err);
    } finally {
      setSubiendoArchivo(false);
    }
  };

  const iconoCirculo = (color, icon, size = 32) => (
    <Box
      sx={{
        bgcolor: color,
        color: "#fff",
        borderRadius: "50%",
        width: size,
        height: size,
        minWidth: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Icon className={icon} sx={{ fontSize: size * 0.5 }} />
    </Box>
  );

  const renderReceta = (meta = {}) => (
    <Box sx={{ minWidth: 210 }}>
      <Stack direction="row" spacing={1} alignItems="center">
        {iconoCirculo("#1d4ed8", "fas fa-file-medical")}
        <Box>
          <Typography variant="subtitle2" fontWeight="bold">
            Receta
          </Typography>
          {meta.paciente && (
            <Typography variant="caption" display="block" color="text.secondary">
              {meta.paciente}
            </Typography>
          )}
        </Box>
      </Stack>
      {(meta.fecha || meta.profesional) && (
        <Typography
          variant="caption"
          display="block"
          color="text.secondary"
          sx={{ mt: 0.75 }}
        >
          {[meta.fecha, meta.profesional].filter(Boolean).join(" · ")}
        </Typography>
      )}
      {meta.link ? (
        <Button
          size="small"
          variant="contained"
          href={meta.link}
          target="_blank"
          rel="noopener noreferrer"
          startIcon={<Icon className="fas fa-download" />}
          sx={{ mt: 1, textTransform: "none" }}
        >
          Ver receta
        </Button>
      ) : (
        meta.filename && <Typography variant="caption">{meta.filename}</Typography>
      )}
    </Box>
  );

  const tituloTurno = (evento) =>
    ({
      NUEVO: "Turno reservado",
      ELIMINA: "Turno cancelado",
      ACTUALIZA: "Turno actualizado",
      RECORDATORIO: "Recordatorio de turno",
    }[evento] || "Turno");

  const renderTurno = (meta = {}) => {
    const cancelado = meta.evento === "ELIMINA";
    return (
      <Box sx={{ minWidth: 210 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          {iconoCirculo(
            cancelado ? "#d32f2f" : "#0288d1",
            cancelado ? "fas fa-calendar-times" : "fas fa-calendar-check"
          )}
          <Box>
            <Typography variant="subtitle2" fontWeight="bold">
              {tituloTurno(meta.evento)}
            </Typography>
            {meta.paciente && (
              <Typography
                variant="caption"
                display="block"
                color="text.secondary"
              >
                {meta.paciente}
              </Typography>
            )}
          </Box>
        </Stack>
        {(meta.fecha || meta.hora) && (
          <Typography variant="body2" sx={{ mt: 0.75 }}>
            <Icon className="far fa-clock" sx={{ fontSize: 13, mr: 0.5 }} />
            {[meta.fecha, meta.hora].filter(Boolean).join(" ")}
          </Typography>
        )}
        {meta.profesional && (
          <Typography variant="caption" display="block">
            {meta.profesional}
          </Typography>
        )}
        {meta.direccion && (
          <Typography
            variant="caption"
            display="block"
            color="text.secondary"
          >
            {meta.direccion}
          </Typography>
        )}
      </Box>
    );
  };

  const reenviar = async (m) => {
    setReenviandoId(m.id);
    try {
      await reenviarMensajeChat({ mensaje: m, idUsuario, nro, chatId });
    } catch (e) {
      console.log("error reenviando mensaje", e);
    } finally {
      setReenviandoId(null);
    }
  };

  const renderContenido = (m) => {
    if (m.subtipo === "receta") return renderReceta(m.meta || {});
    if (m.subtipo === "turno") return renderTurno(m.meta || {});

    if (m.tipo === "reaction") {
      const texto = `${m.texto || ""}`;
      const eliminada = /reacción eliminada/i.test(texto);
      const match = texto.match(/^Reaccionó con (.+)$/i);
      const emoji = m.reaccion || (match ? match[1] : null);
      return (
        <Stack direction="row" spacing={0.75} alignItems="center">
          {emoji && !eliminada ? (
            <Typography sx={{ fontSize: 22, lineHeight: 1 }}>
              {emoji}
            </Typography>
          ) : (
            <Icon
              className={
                eliminada ? "fas fa-heart-broken" : "fas fa-heart"
              }
              sx={{ fontSize: 16, color: "text.secondary" }}
            />
          )}
          <Typography variant="caption" color="text.secondary">
            {eliminada ? "Reacción eliminada" : "Reacción"}
          </Typography>
        </Stack>
      );
    }

    const plantilla = `${m.texto || ""}`.match(/^\[Plantilla\s*(.*?)\]$/i);
    if (m.tipo === "template" && plantilla)
      return (
        <Stack direction="row" spacing={1} alignItems="center">
          {iconoCirculo("#546e7a", "fas fa-list-alt", 28)}
          <Box>
            <Typography variant="subtitle2" fontWeight="bold">
              Plantilla
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {plantilla[1] || "Sin nombre"}
            </Typography>
          </Box>
        </Stack>
      );

    if ((m.tipo === "image" || m.tipo === "sticker") && m.mediaUrl)
      return (
        <Box
          component="img"
          src={m.mediaUrl}
          alt={m.filename || "imagen"}
          onClick={() => setImagenDialog(m.mediaUrl)}
          sx={{
            display: "block",
            maxWidth: 240,
            maxHeight: 240,
            borderRadius: 1,
            cursor: "pointer",
          }}
        />
      );
    if (m.tipo === "audio" && m.mediaUrl)
      return <audio controls src={m.mediaUrl} style={{ maxWidth: 260 }} />;
    if (m.tipo === "video" && m.mediaUrl)
      return (
        <video
          controls
          src={m.mediaUrl}
          style={{ maxWidth: 260, borderRadius: 8, display: "block" }}
        />
      );
    if (m.tipo === "document" && m.mediaUrl)
      return (
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          component="a"
          href={m.mediaUrl}
          target="_blank"
          rel="noopener noreferrer"
          sx={{ color: "inherit", textDecoration: "none" }}
        >
          <Icon className="fas fa-file-alt" />
          <Typography
            variant="body2"
            sx={{ textDecoration: "underline", wordBreak: "break-all" }}
          >
            {m.filename || "Documento"}
          </Typography>
        </Stack>
      );
    return (
      <Typography
        variant="body2"
        sx={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}
      >
        {m.texto}
      </Typography>
    );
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
          const est = estadoIcon(m.estado, m.error);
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
                  bgcolor:
                    m.subtipo === "receta"
                      ? "#e8eefc"
                      : m.subtipo === "turno"
                      ? "#e1f0fb"
                      : inMsg
                      ? "#ffffff"
                      : "#dcf8c6",
                  borderRadius: 2,
                  px: 1.25,
                  py: 0.75,
                  boxShadow: "0 1px 0.5px rgba(0,0,0,0.13)",
                }}
              >
                {renderContenido(m)}
                {!m.subtipo && esMedia(m.tipo) && !esPlaceholder(m.texto) && (
                  <Typography
                    variant="body2"
                    sx={{
                      mt: 0.5,
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word",
                    }}
                  >
                    {m.texto}
                  </Typography>
                )}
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
                  {!inMsg && m.estado === "ERROR" && (
                    <Tooltip title="Reenviar mensaje">
                      <IconButton
                        size="small"
                        sx={{ p: 0.25 }}
                        disabled={reenviandoId === m.id}
                        onClick={() => reenviar(m)}
                      >
                        {reenviandoId === m.id ? (
                          <CircularProgress size={12} />
                        ) : (
                          <Icon className="fas fa-redo" sx={{ fontSize: 12 }} />
                        )}
                      </IconButton>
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
        <input
          type="file"
          hidden
          ref={fileRef}
          onChange={subirArchivo}
        />
        <IconButton
          onClick={() => fileRef.current && fileRef.current.click()}
          disabled={subiendoArchivo}
          title="Adjuntar archivo"
        >
          {subiendoArchivo ? (
            <CircularProgress size={18} />
          ) : (
            <Icon className="fas fa-paperclip" />
          )}
        </IconButton>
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

      <DialogContenido
        titulo="Imagen"
        open={!!imagenDialog}
        setOpen={(v) => {
          if (!v) setImagenDialog(null);
        }}
        maxWidth="md"
      >
        {imagenDialog && (
          <Box
            component="img"
            src={imagenDialog}
            sx={{ width: "100%", height: "auto", borderRadius: 1 }}
          />
        )}
      </DialogContenido>

      <AsignarPacienteDialog
        open={openAsignar}
        setOpen={setOpenAsignar}
        chatId={chatId}
      />
    </Box>
  );
}
