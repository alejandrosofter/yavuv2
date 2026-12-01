import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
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
export default function ConfigActividadad({}) {
  return (
    <Grid container>
      <TabsFormik
        label="Configs"
        vistas={[
          {
            label: "impresion",
            nro: 0,
            vista: (
              <Grid spacing={2} container>
                <Grid item md={3}>
                  <Typography variant="caption" component="div" gutterBottom>
                    Impresion Turno{" "}
                  </Typography>
                  <SelectPlantilla
                    campo="impresionTurno"
                    label="Impresion Turno"
                  />
                </Grid>
                <Grid item md={3}>
                  <Typography variant="caption" component="div" gutterBottom>
                    Email Nuevo Turno{" "}
                  </Typography>
                  <SelectPlantilla campo="plantillaTurno" label="Plantilla" />
                </Grid>
                <Grid item md={3}>
                  <Typography variant="caption" component="div" gutterBottom>
                    Email Elimina Turno{" "}
                  </Typography>
                  <SelectPlantilla
                    campo="plantillaElimina"
                    label="Plantilla Elimina"
                  />
                </Grid>
                <Grid item md={3}>
                  <Typography variant="caption" component="div" gutterBottom>
                    Confirmar Turno{" "}
                  </Typography>
                  <SelectPlantilla
                    campo="plantillaConfirmaTurno"
                    label="Confirmar Turno"
                  />
                </Grid>
                <Grid item md={3}>
                  <Typography variant="caption" component="div" gutterBottom>
                    Plantilla Meta (recordatorio)
                  </Typography>
                  <Input
                    campo="plantillaTurnoMeta"
                    label="Nombre plantilla Meta"
                  />
                  <Typography variant="caption" component="div">
                    Variables: {"{{1}}"} nombre, {"{{2}}"} fecha, {"{{3}}"} hora,
                    {"{{4}}"} profesional, {"{{5}}"} dirección
                  </Typography>
                </Grid>
                <Grid item md={3}>
                  <Typography variant="caption" component="div" gutterBottom>
                    Plantilla Meta (aviso nuevo turno)
                  </Typography>
                  <Input
                    campo="plantillaAvisoTurnoMeta"
                    label="Nombre plantilla Meta"
                  />
                  <Typography variant="caption" component="div">
                    Variables: {"{{1}}"} nombre, {"{{2}}"} fecha, {"{{3}}"} hora,
                    {"{{4}}"} profesional, {"{{5}}"} dirección
                  </Typography>
                </Grid>
                <Grid item md={3}>
                  <Typography variant="caption" component="div" gutterBottom>
                    Plantilla Meta (cancelación de turno)
                  </Typography>
                  <Input
                    campo="plantillaEliminaMeta"
                    label="Nombre plantilla Meta"
                  />
                  <Typography variant="caption" component="div">
                    Variables: {"{{1}}"} nombre, {"{{2}}"} fecha, {"{{3}}"} hora,
                    {"{{4}}"} profesional, {"{{5}}"} dirección
                  </Typography>
                </Grid>
              </Grid>
            ),
          },
          {
            label: "Tipo de Turnos",
            nro: 1,
            vista: (
              <DataGridFormikItems
                label="Tipo de Turnos"
                Modelo={ModeloConfig}
                FormularioItem={FormItem}
                campo="tipoTurnos"
                columns={[
                  { field: "nombre", headerName: "Nombre", width: 350 },
                  { field: "duracion", headerName: "Duracion", width: 80 },
                ]}
              />
            ),
          },
          {
            label: "Categoria de Turnos",
            nro: 2,
            vista: (
              <DataGridFormikItems
                label="Categoria de Turnos"
                Modelo={ModeloConfig}
                FormularioItem={FormCategoria}
                campo="categoriaTurnos"
                columns={[
                  { field: "nombre", headerName: "Nombre", width: 350 },
                  { field: "duracion", headerName: "Duracion", width: 80 },
                ]}
              />
            ),
          },
          {
            label: "Notificaciones",
            nro: 3,
            vista: (
              <Grid spacing={2} container>
                <Grid item md={3}>
                  <Switch
                    label="Notificar por Whatsapp"
                    campo="whatsapp_notificarGral"
                  />
                </Grid>
                <Grid item md={2}>
                  <Input label="Nro Tel" campo="whatsapp_nro" />
                </Grid>
              </Grid>
            ),
          },
        ]}
      />
    </Grid>
  );
}
