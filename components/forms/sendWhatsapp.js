import DialogContenido from "@components/forms/dialogContenido";
import { addQueryApi } from "@helpers/db";
import {
  Backdrop,
  Button,
  CircularProgress,
  TextField,
  Grid,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";

export default function SendWhatsapp({
  open,
  setOpen,
  data,
  preTelefono,
  fnName = "enviarRecetaWhatsapp",
  titulo = "ENVIO POR WHATSAPP",
}) {
  const [telefono, setTelefono] = useState(preTelefono || "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setTelefono(preTelefono || "");
  }, [preTelefono]);

  const enviar = () => {
    setLoading(true);
    addQueryApi(fnName, { ...data, telefono })
      .then((res) => {
        setLoading(false);
        setOpen(false);
      })
      .catch((err) => {
        setLoading(false);
        setOpen(false);
      });
  };

  return (
    <DialogContenido
      maxWidth="sm"
      fullWidth={true}
      titulo={titulo}
      open={open}
      setOpen={setOpen}
    >
      <Grid sx={{ p: 2 }} spacing={3} container>
        <Grid item md={10}>
          <TextField
            fullWidth={true}
            label="Teléfono (con código de país)"
            onChange={(event) => setTelefono(event.target.value)}
            value={telefono}
          />
        </Grid>
        <Grid item md={2}>
          <Button variant="outlined" onClick={enviar}>
            Enviar
          </Button>
        </Grid>
        <Grid item md={12}>
          <Typography variant="body2">
            Se enviará la receta en PDF por WhatsApp. Aguarde y en notificaciones
            verá el estado del envío.
          </Typography>
        </Grid>
        <Backdrop
          sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 1 }}
          open={loading}
        >
          <CircularProgress color="inherit" />
        </Backdrop>
      </Grid>
    </DialogContenido>
  );
}
