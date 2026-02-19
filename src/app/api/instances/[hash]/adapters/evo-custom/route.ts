import { decode } from "@/lib/hashids";
import { IntrinsicException } from "@/lib/intrinsic-exception";
import { createRoute } from "@/lib/router-handler";
import { handleReceivedMessage } from "@/modules/messages/message.service";
import createHttpError from "http-errors";
import { NextRequest } from "next/server";
import z from "zod";

export const POST = createRoute(
  async (req: NextRequest, { params }) => {
    const event = await req.json();
    if (
      event?.event !== "messages.upsert" ||
      !event.data?.key?.remoteJid ||
      !event.data.message?.conversation
    )
      return "Evento invalido para esta ação";

    const { hash } = await params;

    const [instanceId] = decode("INST", hash);
    if (!instanceId)
      throw new createHttpError.NotFound("Instancia não encontrada");

    console.log(JSON.stringify(event, null, 2));

    try {
      await handleReceivedMessage({
        instanceId: instanceId as number,
        fromMe: event.data.key.fromMe,
        name: event.data.pushName,
        jid: event.data.key.remoteJid,
        phone: event.data.key.phone,
        message: event.data.message.conversation,
      });
    } catch (e) {
      if (IntrinsicException.isIntrinsicException(e))
        console.error("INTRINSIC_ERROR:", e.message);
      else console.error("UNEXPECTED_ERROR:", e);
    }

    return {
      message: "Mensagem recebida com sucesso",
    };
  },
  {
    body: z.object({
      test: z.string().optional(),
    }),
  },
);
