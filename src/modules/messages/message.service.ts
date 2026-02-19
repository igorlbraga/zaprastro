import { env } from "@/lib/env";
import { decode } from "@/lib/hashids";
import { IntrinsicException } from "@/lib/intrinsic-exception";
import prisma from "@/lib/prisma";
import axios from "axios";
import { DateTime } from "luxon";
import { IReceivedMessageDTO } from "./messages.dto";

export async function handleReceivedMessage(event: IReceivedMessageDTO) {
  console.log('Received "received" event:', JSON.stringify(event));

  if (!event.fromMe) {
    const initialMessagePattern = /\n\nCódigo:\s*([A-Z0-9]+)$/;
    const codeMatch = event.message.match(initialMessagePattern);

    if (codeMatch) {
      const code = codeMatch[1];
      const [leadId] = decode("R", code);
      if (!leadId) throw new IntrinsicException("Invalid code");

      await handleInitialMessage(leadId as number, code, event);
      return;
    }

    const emailPattern = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
    const emailMatch = event.message.match(emailPattern);

    if (emailMatch) {
      await saveEmail(emailMatch[0], event);
      return;
    }
  } else await handleSentMessage(event);
}

export async function handleInitialMessage(
  leadId: number,
  code: string,
  event: IReceivedMessageDTO
) {
  const lead = await prisma.lead.findFirst({
    where: {
      id: leadId,
      link: { instanceId: event.instanceId },
    },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      link: true,
    },
  });

  if (!lead) throw new IntrinsicException("Lead not found");

  await prisma.lead.update({
    data: {
      phone: event.phone ? event.phone : lead.phone,
      name: event.name,
      jid: event.jid,
    },
    where: {
      id: lead.id,
    },
  });

  const gMetrics = {} as any;

  if (lead.gclid) gMetrics.gclid = lead.gclid;
  else if (lead.wbraid) gMetrics.wbraid = lead.wbraid;
  else if (lead.gbraid) gMetrics.gbraid = lead.gbraid;

  await axios.post(
    "/12bff97f-1fa4-4e73-b2c7-d4cd480423c1",
    {
      type: "lead",
      leadId: lead.id,
      leadCode: code,
      linkAlias: lead.link.alias,
      name: event.name,
      email: lead.email,
      phone: event.phone ? `+${event.phone}` : undefined,
      site: lead.site,
      source: lead.source,
      utm_source: lead.utm_source,
      utm_medium: lead.utm_medium,
      utm_term: lead.utm_term,
      createdAt: DateTime.fromJSDate(lead.createdAt, {
        zone: "America/Sao_Paulo",
      }).toFormat("yyyy-MM-dd HH:mm:ssZZ"),
      ...gMetrics,
    },
    { baseURL: env.N8N_WEBHOOK_URL }
  );

  console.log("Initial Message Registered");
}

async function saveEmail(email: string, event: IReceivedMessageDTO) {
  const orConditions: any[] = [{ jid: event.jid }, { email }];

  if (event.phone) orConditions.push({ phone: event.phone });

  const lead = await prisma.lead.findFirst({
    where: {
      AND: [{ OR: orConditions }, { link: { instanceId: event.instanceId } }],
    },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      link: true,
    },
  });

  if (!lead) throw new IntrinsicException("Lead not found");

  await prisma.lead.update({
    data: {
      phone: event.phone ? event.phone : lead.phone,
      email,
      name: event.name,
      jid: event.jid,
    },
    where: {
      id: lead.id,
    },
  });

  const gMetrics = {} as any;

  if (lead.gclid) gMetrics.gclid = lead.gclid;
  else if (lead.wbraid) gMetrics.wbraid = lead.wbraid;
  else if (lead.gbraid) gMetrics.gbraid = lead.gbraid;

  await axios.post(
    "/12bff97f-1fa4-4e73-b2c7-d4cd480423c1",
    {
      type: "lead",
      leadId: lead.id,
      linkAlias: lead.link.alias,
      email,
      name: event.name,
      phone: event.phone ? `+${event.phone}` : undefined,
      site: lead.site,
      source: lead.source,
      utm_source: lead.utm_source,
      utm_medium: lead.utm_medium,
      utm_term: lead.utm_term,
      createdAt: DateTime.fromJSDate(lead.createdAt, {
        zone: "America/Sao_Paulo",
      }).toFormat("yyyy-MM-dd HH:mm:ssZZ"),
      ...gMetrics,
    },
    { baseURL: env.N8N_WEBHOOK_URL }
  );

  console.log("Email Registered");
}

async function handleSentMessage(event: IReceivedMessageDTO) {
  const orConditions: any[] = [{ jid: event.jid }];

  if (event.phone) orConditions.push({ phone: event.phone });

  const lead = await prisma.lead.findFirst({
    where: {
      AND: [{ OR: orConditions }, { link: { instanceId: event.instanceId } }],
    },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      link: true,
    },
  });

  if (!lead) throw new IntrinsicException("Lead not found");

  const isSale = event.message.toLowerCase().includes(lead.link.saleKeyword);

  if (!isSale) throw new IntrinsicException("Message was ignored");

  await prisma.lead.update({
    data: {
      convertedAt: new Date(),
    },
    where: { id: lead.id },
  });

  const gMetrics = {} as any;
  if (lead.gclid) gMetrics.gclid = lead.gclid;
  else if (lead.wbraid) gMetrics.wbraid = lead.wbraid;
  else if (lead.gbraid) gMetrics.gbraid = lead.gbraid;

  console.log(`Lead ${lead.id} converted`);
}
