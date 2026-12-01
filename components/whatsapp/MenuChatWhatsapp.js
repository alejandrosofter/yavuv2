import { useCollection } from "@nandorojo/swr-firestore";
import { Badge, IconButton, Tooltip } from "@mui/material";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import { useRouter } from "next/router";

export default function MenuChatWhatsapp({ auth }) {
  const router = useRouter();
  const idUsuario = auth?.id || "";
  const { data: chats } = useCollection("whatsappChats", {
    listen: true,
    where: [["idUsuario", "==", idUsuario]],
  });
  const unread = (chats || []).reduce((a, c) => a + (c.noLeidos || 0), 0);
  if (!idUsuario) return null;
  return (
    <Tooltip title="Chat WhatsApp">
      <IconButton
        color="inherit"
        onClick={() => router.push("/whatsapp/chats")}
      >
        <Badge badgeContent={unread} color="error" max={99}>
          <WhatsAppIcon fontSize="small" />
        </Badge>
      </IconButton>
    </Tooltip>
  );
}
