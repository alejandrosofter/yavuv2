import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";

const META_VERIFY_TOKEN = "yavu-meta-verify-2026";
import FormSubitemColeccion from "@components/forms/editarSubitemColeccion";

import DataGridFormikItems from "@components/forms/dataGridFormik";
import FormItem from "./_form";
import Input from "@components/forms/input";
import Switch from "@components/forms/switch";
import FormCategoria from "./_formCategoria";
import { ModeloConfig } from "@modelos/ModeloSocios";
import TabsFormik, { TabPanel } from "@components/forms/tab";
import TitulosFormularios from "@components/forms/tituloFormularios";
import SelectPlantilla from "@components/plantillas/selectPlantilla";
import { UseConfigModulo } from "@helpers/useConfigModulo";
import useLayout from "@hooks/useLayout";
export default function ConfigWsap({}) {
  return (
    <Grid container>
      <TabsFormik
        label="Configs"
        vistas={[
          {
            label: "server",
            nro: 0,
            vista: (
              <Grid spacing={2} container>
                <Grid item md={3}>
                  <Typography variant="caption" component="div" gutterBottom>
                    ACTIVO
                  </Typography>
                  <Switch label="Esta Activo" campo="activo" />
                </Grid>
                <Grid item md={3}>
                  <Typography variant="caption" component="div" gutterBottom>
                    URL HOST
                  </Typography>
                  <Input label="Host" campo="hosting" />
                </Grid>
                <Grid item md={3}>
                  <Typography variant="caption" component="div" gutterBottom>
                    User
                  </Typography>
                  <Input label="Usuario" campo="user" />
                </Grid>
                <Grid item md={3}>
                  <Typography variant="caption" component="div" gutterBottom>
                    Token
                  </Typography>
                  <Input label="Token" campo="token" />
                </Grid>
                <Grid item md={3}>
                  <Typography variant="caption" component="div" gutterBottom>
                    Id BOT
                  </Typography>
                  <Input label="ID BOT" campo="idBot" />
                </Grid>
                <Grid item md={3}>
                  <Typography variant="caption" component="div" gutterBottom>
                    Url confirmacion turnos{" "}
                  </Typography>
                  <Input label="Url Confirmacion turno" campo="urlConfirm" />
                </Grid>
                <Grid item md={3}>
                  <Typography variant="caption" component="div" gutterBottom>
                    Meta Phone Number ID
                  </Typography>
                  <Input label="Phone Number ID" campo="cloudApiPhoneNumberId" />
                </Grid>
                <Grid item md={3}>
                  <Typography variant="caption" component="div" gutterBottom>
                    Meta WABA ID
                  </Typography>
                  <Input label="WhatsApp Business ID" campo="cloudApiWabaId" />
                </Grid>
                <Grid item md={3}>
                  <Typography variant="caption" component="div" gutterBottom>
                    Meta Token
                  </Typography>
                  <Input label="Cloud API Token" campo="cloudApiToken" />
                </Grid>
                <Grid item md={3}>
                  <Typography variant="caption" component="div" gutterBottom>
                    Meta Version
                  </Typography>
                  <Input label="Cloud API Version" campo="cloudApiVersion" />
                </Grid>
                <Grid item md={12}>
                  <Typography variant="caption" component="div" gutterBottom>
                    Meta Verify Token (fijo — usá este valor en el webhook de Meta)
                  </Typography>
                  <Box
                    sx={{
                      p: 1,
                      border: "1px solid",
                      borderColor: "divider",
                      borderRadius: 1,
                      bgcolor: "background.paper",
                      fontFamily: "monospace",
                      fontSize: 14,
                      userSelect: "all",
                    }}
                  >
                    {META_VERIFY_TOKEN}
                  </Box>
                </Grid>
              </Grid>
            ),
          },
        ]}
      />
    </Grid>
  );
}
