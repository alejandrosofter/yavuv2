import { useEffect, useMemo, useRef, useState } from "react";
import {
  Backdrop,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  Grid,
  Icon,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import CloseIcon from "@mui/icons-material/Close";
import moment from "moment";
import { fuego, useCollection } from "@nandorojo/swr-firestore";
import { addQueryApi } from "@helpers/db";
import Dialogo from "@components/forms/dialogo";

const PAGE_SIZE = 40;

const getMs = (item) => {
  if (item?.fecha_timestamp) return item.fecha_timestamp;
  if (item?.fecha) {
    if (item.fecha._seconds) return item.fecha._seconds * 1000;
    return new Date(item.fecha).getTime();
  }
  return 0;
};

const getEstadoInfo = (item) => {
  const estado = item.estado || "PENDIENTE";
  const meta = item.estadoMeta;
  if (estado === "ERROR")
    return { label: "Error", color: "error", icon: "fas fa-times-circle" };
  if (meta === "read")
    return { label: "Leído", color: "success", icon: "fas fa-check-double" };
  if (meta === "delivered")
    return {
      label: "Entregado",
      color: "success",
      icon: "fas fa-check-double",
    };
  if (estado === "ENVIADO")
    return { label: "Enviado", color: "success", icon: "fas fa-check" };
  if (estado === "ENVIANDO")
    return { label: "Enviando", color: "warning", icon: "fas fa-clock" };
  return { label: "Pendiente", color: "default", icon: "fas fa-hourglass-half" };
};

const getTipoLabel = (item) => {
  if (item.templateName === "recordatorio_turno") return "Recordatorio";
  if (item.templateName === "nuevo_turno") return "Aviso de turno";
  if (item.templateName) return item.templateName;
  if (item.tipo === "text") return "Texto";
  if (item.tipo === "document") return "Documento";
  return "Mensaje";
};

export default function TareasWhatsapp({ fechaBusca }) {
  const [open, setOpen] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [openPendientes, setOpenPendientes] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(null);

  const [mensajes, setMensajes] = useState([]);
  const [lastDoc, setLastDoc] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [loadingList, setLoadingList] = useState(false);
  const loadingRef = useRef(false);

  const { data: ejecuciones } = useCollection(`turnos_scheduler`, {
    listen: true,
    limit: 30,
    orderBy: ["fecha", "desc"],
  });

  const cargarPagina = async (reset = false) => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoadingList(true);
    try {
      let q = fuego.db
        .collection("whatsapps")
        .orderBy("fecha_timestamp", "desc")
        .limit(PAGE_SIZE);
      if (!reset && lastDoc) q = q.startAfter(lastDoc);
      const snap = await q.get();
      const nuevos = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setMensajes((prev) => (reset ? nuevos : [...prev, ...nuevos]));
      setLastDoc(snap.docs.length > 0 ? snap.docs[snap.docs.length - 1] : null);
      setHasMore(snap.docs.length === PAGE_SIZE);
    } catch (e) {
      console.log("error cargando mensajes", e);
    } finally {
      loadingRef.current = false;
      setLoadingList(false);
    }
  };

  useEffect(() => {
    if (open) {
      setMensajes([]);
      setLastDoc(null);
      setHasMore(true);
      cargarPagina(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleScroll = (e) => {
    const el = e.target;
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 160) {
      if (hasMore) cargarPagina(false);
    }
  };

  const grupos = useMemo(() => {
    const g = {};
    (mensajes || []).forEach((m) => {
      const ms = getMs(m);
      const key = ms ? moment(ms).format("DD/MM/YYYY") : "Sin fecha";
      if (!g[key]) g[key] = [];
      g[key].push(m);
    });
    return g;
  }, [mensajes]);

  const notificar = () => {
    setLoading(true);
    addQueryApi("notificarTurnos", { fechaBusca: fechaBusca })
      .then(() => {
        setLoading(false);
        setOpenConfirm(false);
      })
      .catch((error) => {
        console.log(`error`, error);
        setLoading(false);
      });
  };
  const enviarPendientes = () => {
    setLoading(true);
    addQueryApi("enviarPendientes", { fechaBusca: fechaBusca })
      .then(() => {
        setLoading(false);
        setOpenPendientes(false);
      })
      .catch((error) => {
        console.log(`error`, error);
        setLoading(false);
      });
  };
  const closeDrop = () => setLoading(false);

  const reenviar = async (item) => {
    setResending(item.id);
    try {
      const data = {
        idUsuario: item.idUsuario,
        nroTelefono: item.nroTelefono,
        tipo: item.tipo,
        templateName: item.templateName,
        languageCode: item.languageCode,
        parameters: item.parameters,
        buttons: item.buttons,
        mensaje: item.mensaje,
        link: item.link,
        caption: item.caption,
        filename: item.filename,
        paciente: item.paciente,
        fecha: new Date(),
        estado: "PENDIENTE",
        reenvioDe: item.id,
      };
      Object.keys(data).forEach((k) => {
        if (data[k] === undefined || data[k] === null) delete data[k];
      });
      await fuego.db.collection("whatsapps").add(data);
      setTimeout(() => cargarPagina(true), 1500);
    } catch (e) {
      console.log("error reenviando", e);
    } finally {
      setResending(null);
    }
  };

  return (
    <Grid container>
      <Grid item xs={12}>
        <Button onClick={() => setOpen(true)}>
          <WhatsAppIcon /> Notificaciones
        </Button>
      </Grid>

      <Drawer anchor="right" open={open} onClose={() => setOpen(false)}>
        <Box
          sx={{
            width: { xs: "100vw", sm: 460 },
            height: "100vh",
            display: "flex",
            flexDirection: "column",
          }}
          role="presentation"
        >
          <Box sx={{ p: 2, borderBottom: "1px solid", borderColor: "divider" }}>
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{ mb: 1 }}
            >
              <Stack direction="row" alignItems="center" spacing={1}>
                <WhatsAppIcon color="success" />
                <Typography variant="h6">Notificaciones</Typography>
              </Stack>
              <IconButton onClick={() => setOpen(false)} size="small">
                <CloseIcon />
              </IconButton>
            </Stack>
            <Stack direction="row" spacing={1} flexWrap="wrap">
              <Button
                size="small"
                variant="outlined"
                onClick={() => setOpenConfirm(true)}
              >
                <Icon sx={{ mr: 1 }} className="fas fa-paper-plane" />
                Manual
              </Button>
              <Button
                size="small"
                variant="outlined"
                onClick={enviarPendientes}
              >
                <Icon sx={{ mr: 1 }} className="fas fa-clock-rotate-left" />
                Enviar Pendientes
              </Button>
            </Stack>
          </Box>

          <Box sx={{ flex: 1, overflowY: "auto", p: 2 }} onScroll={handleScroll}>
            <Typography variant="subtitle2" sx={{ mb: 0 }}>
              <Icon className="fas fa-robot" sx={{ mr: 1 }} /> Ejecuciones del
              recordatorio (scheduler)
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: "block", mb: 1 }}
            >
              Se ejecuta automáticamente todos los días a las 18:00 hs
              (Argentina).
            </Typography>
            {ejecuciones && ejecuciones.length > 0 ? (
              <Stack spacing={0.5} sx={{ mb: 2 }}>
                {ejecuciones.map((run) => {
                  const ms = getMs(run);
                  const ok = run.estado === "OK";
                  return (
                    <Box
                      key={run.id}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1,
                        p: 0.75,
                        borderRadius: 1,
                        bgcolor: "action.hover",
                      }}
                    >
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Icon
                          className={
                            ok ? "fas fa-circle-check" : "fas fa-circle-xmark"
                          }
                          sx={{ color: ok ? "success.main" : "error.main" }}
                        />
                        <Typography variant="body2">
                          {ms ? moment(ms).format("DD/MM/YYYY HH:mm") : "-"}
                        </Typography>
                        <Chip
                          size="small"
                          label={run.origen || "scheduler"}
                          variant="outlined"
                        />
                      </Stack>
                      <Typography variant="caption" color="text.secondary">
                        {ok
                          ? `${run.cantidad || 0} enviados${
                              run.fechaTurnos ? ` · ${run.fechaTurnos}` : ""
                            }`
                          : run.error || "Error"}
                      </Typography>
                    </Box>
                  );
                })}
              </Stack>
            ) : (
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", mb: 2 }}
              >
                Todavía no hay ejecuciones registradas.
              </Typography>
            )}

            <Divider sx={{ mb: 1 }} />
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              <Icon className="fas fa-envelope" sx={{ mr: 1 }} /> Mensajes por
              fecha
            </Typography>

            {mensajes.length === 0 && !loadingList && (
              <Typography variant="caption" color="text.secondary">
                No se realizó ninguna notificación.
              </Typography>
            )}

            {Object.entries(grupos).map(([fecha, items]) => (
              <Box key={fecha} sx={{ mb: 2 }}>
                <Typography
                  variant="overline"
                  sx={{ color: "primary.main", fontWeight: "bold" }}
                >
                  {fecha} ({items.length})
                </Typography>
                {items.map((item) => {
                  const info = getEstadoInfo(item);
                  const ms = getMs(item);
                  return (
                    <Box
                      key={item.id}
                      sx={{
                        p: 1,
                        mb: 0.5,
                        borderRadius: 1,
                        border: "1px solid",
                        borderColor: "divider",
                      }}
                    >
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        spacing={1}
                      >
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Icon
                            className={info.icon}
                            sx={{
                              color:
                                info.color === "error"
                                  ? "error.main"
                                  : info.color === "success"
                                  ? "success.main"
                                  : "text.disabled",
                            }}
                          />
                          <Typography variant="body2" fontWeight="bold">
                            {`${item.paciente?.apellido || ""} ${
                              item.paciente?.nombre || ""
                            }`.trim() || "Paciente"}
                          </Typography>
                        </Stack>
                        <Tooltip
                          title={item.mensaje || "Sin texto"}
                          arrow
                          placement="left"
                          sx={{ maxWidth: 380 }}
                        >
                          <Chip
                            size="small"
                            label={info.label}
                            color={info.color}
                            variant={
                              info.color === "default" ? "outlined" : "filled"
                            }
                          />
                        </Tooltip>
                      </Stack>
                      <Stack
                        direction="row"
                        spacing={1}
                        alignItems="center"
                        sx={{ mt: 0.5 }}
                      >
                        <Typography variant="caption" color="text.secondary">
                          {item.nroTelefono || "SIN NRO"}
                        </Typography>
                        <Chip
                          size="small"
                          variant="outlined"
                          label={getTipoLabel(item)}
                        />
                        <Typography variant="caption" color="text.secondary">
                          {ms ? moment(ms).format("HH:mm") : ""}
                        </Typography>
                      </Stack>
                      {item.estado === "ERROR" && item.error && (
                        <Typography
                          variant="caption"
                          color="error"
                          sx={{ display: "block", mt: 0.5 }}
                        >
                          {item.error}
                        </Typography>
                      )}
                      {item.estado === "ERROR" && (
                        <Button
                          size="small"
                          variant="outlined"
                          sx={{ mt: 0.5 }}
                          disabled={resending === item.id}
                          onClick={() => reenviar(item)}
                        >
                          <Icon sx={{ mr: 1 }} className="fas fa-rotate-right" />
                          {resending === item.id ? "Reenviando..." : "Reenviar"}
                        </Button>
                      )}
                    </Box>
                  );
                })}
              </Box>
            ))}

            <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}>
              {loadingList ? (
                <CircularProgress size={24} />
              ) : hasMore && mensajes.length > 0 ? (
                <Button size="small" onClick={() => cargarPagina(false)}>
                  Cargar más
                </Button>
              ) : (
                mensajes.length > 0 && (
                  <Typography variant="caption" color="text.secondary">
                    — fin —
                  </Typography>
                )
              )}
            </Box>
          </Box>
        </Box>
      </Drawer>

      <Dialogo
        titulo="Confirma"
        detalle={"Estas seguro de crear la notificion en esta fecha?"}
        open={openConfirm}
        setOpen={setOpenConfirm}
        callbackAcepta={() => notificar()}
      />
      <Dialogo
        titulo="Envio de Pendientes"
        detalle={"Estas seguro de enviar los pendientes"}
        open={openPendientes}
        setOpen={setOpenPendientes}
        callbackAcepta={() => enviarPendientes()}
      />
      <Backdrop
        sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 1 }}
        open={loading}
        onClick={closeDrop}
      >
        <CircularProgress color="inherit" />
      </Backdrop>
    </Grid>
  );
}
