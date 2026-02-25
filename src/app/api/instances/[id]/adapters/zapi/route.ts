import { handleReceivedMessage } from "@/modules/messages/message.service";
import createHttpError from "http-errors";
import { NextRequest } from "next/server";

export interface ReceivedCallback {
  isStatusReply: boolean;
  senderLid: string;
  connectedPhone: string;
  waitingMessage: boolean;
  isEdit: boolean;
  isGroup: boolean;
  instanceId: string;
  messageId: string;
  phone: string;
  fromMe: boolean;
  momment: number;
  status: "RECEIVED" | "SENT" | "DELIVERED" | "READ";
  chatName: string;
  senderPhoto: string;
  senderName: string;
  participantPhone: string | null;
  participantLid: string | null;
  photo: string;
  broadcast: boolean;
  type: "ReceivedCallback";
  text?: { message?: string };
}

export async function POST(req: NextRequest, { params }) {
  const event = (await req.json()) as ReceivedCallback;
  if (!event.text?.message) return "Evento invalido para esta ação";

  const { id } = await params;

  console.log(JSON.stringify(event, null, 2));

  try {
    await handleReceivedMessage({
      instanceId: id,
      fromMe: event.fromMe,
      name: event.senderName,
      jid: event.senderLid,
      phone: event.phone,
      message: event.text?.message,
    });
  } catch (e) {
    if (createHttpError.isHttpError(e)) console.error(e.message);
    else console.error("UNEXPECTED_ERROR:", e);
  }

  return {
    message: "Mensagem recebida com sucesso",
  };
}
