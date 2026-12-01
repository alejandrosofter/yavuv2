import { fuego } from "@nandorojo/swr-firestore";
import { Box, Typography } from "@mui/material";
import DialogContenido from "@components/forms/dialogContenido";
import SelectPaciente from "@components/pacientes/selectPaciente";

export default function AsignarPacienteDialog({
  open,
  setOpen,
  chatId,
  onAsignado,
}) {
  const asignar = async (valor, item) => {
    if (!item || !chatId) return;
    await fuego.db
      .collection("whatsappChats")
      .doc(chatId)
      .update({
        idPaciente: item.id,
        paciente: {
          nombre: item.nombre,
          apellido: item.apellido,
          telefono: item.telefono,
        },
      });
    setOpen(false);
    if (onAsignado) onAsignado(item);
  };

  return (
    <DialogContenido
      titulo="Asignar a un paciente"
      open={open}
      setOpen={setOpen}
      maxWidth="sm"
      fullWidth
    >
      <Box sx={{ p: 1 }}>
        <Typography variant="caption" color="text.secondary">
          Buscá y seleccioná el paciente para vincular esta conversación.
        </Typography>
        <Box sx={{ mt: 1 }}>
          <SelectPaciente
            esForm={false}
            label="Buscar paciente"
            callbackchange={asignar}
          />
        </Box>
      </Box>
    </DialogContenido>
  );
}
