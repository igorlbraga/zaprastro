import { decode } from "@/lib/hashids";
import prisma from "@/lib/prisma";
import { createRoute } from "@/lib/router-handler";
import createHttpError from "http-errors";

export const GET = createRoute(async (req, { searchParams }) => {
  const code = searchParams?.get("code");
  const phone = searchParams?.get("phone");

  const conditions: any[] = [];

  if (code) {
    const [id] = decode("R", code);
    if (!id) throw new createHttpError.NotFound("Lead not found");
    conditions.push({ id: id as number });
  }

  if (phone) {
    let raw = phone.replace(/\D/g, "");
    if (raw.startsWith("0")) raw = raw.substring(1);
    if (!raw.startsWith("55")) raw = `55${raw}`;
    if (raw.length < 10 || raw.length > 15)
      throw new createHttpError.BadRequest("Invalid phone number");
    conditions.push({ phone: raw });
  }

  if (conditions.length === 0)
    throw new createHttpError.BadRequest("No valid query parameters provided");

  const lead = await prisma.lead.findFirst({ where: { OR: conditions } });

  if (!lead) throw new createHttpError.NotFound("Lead not found");

  await prisma.lead.update({
    data: {
      convertedAt: new Date(),
    },
    where: { id: lead.id },
  });

  return lead;
});
