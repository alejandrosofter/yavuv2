import { fuego } from "@nandorojo/swr-firestore";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { Box, Grid, Icon, Typography } from "@mui/material";
import useLayout from "@hooks/useLayout";
import ListaChats from "@components/whatsapp/chat/ListaChats";
import Conversacion from "@components/whatsapp/chat/Conversacion";
import {
  getChatId,
  normalizarNro,
  getNombrePaciente,
} from "@components/whatsapp/chat/chatUtils";

export default function ChatsWhatsapp() {
  useLayout({
    label: "Chat WhatsApp",
    titulo: "CHAT WHATSAPP",
    acciones: [],
  });
  const router = useRouter();
  const idUsuario = fuego.auth().currentUser?.uid;
  const [seleccion, setSeleccion] = useState(null);

  useEffect(() => {
    const nro = router.query.nro;
    if (nro && idUsuario) {
      const nombre = router.query.nombre || "";
      setSeleccion({
        id: getChatId(idUsuario, nro),
        nro: normalizarNro(nro),
        nombre,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.query.nro, idUsuario]);

  if (!idUsuario) return "";

  return (
    <Grid
      container
      sx={{ height: "calc(100vh - 130px)", border: "1px solid", borderColor: "divider" }}
    >
      <Grid
        item
        xs={12}
        md={4}
        sx={{
          borderRight: { md: "1px solid" },
          borderBottom: { xs: "1px solid", md: "none" },
          borderColor: "divider",
          height: { xs: "40%", md: "100%" },
          overflow: "hidden",
        }}
      >
        <ListaChats
          idUsuario={idUsuario}
          seleccionId={seleccion && seleccion.id}
          onSelect={setSeleccion}
        />
      </Grid>
      <Grid
        item
        xs={12}
        md={8}
        sx={{ height: { xs: "60%", md: "100%" }, display: "flex", flexDirection: "column" }}
      >
        {seleccion ? (
          <Conversacion
            idUsuario={idUsuario}
            chatId={seleccion.id}
            nro={seleccion.nro}
            titulo={getNombrePaciente(seleccion)}
            paciente={seleccion.paciente}
            chat={seleccion}
          />
        ) : (
          <Box sx={{ m: "auto", textAlign: "center", p: 4 }}>
            <Icon className="fab fa-whatsapp" sx={{ fontSize: 60, color: "#25D366" }} />
            <Typography variant="h6" color="text.secondary">
              Seleccioná una conversación
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Elegí un paciente de la lista para ver y responder sus mensajes.
            </Typography>
          </Box>
        )}
      </Grid>
    </Grid>
  );
}
