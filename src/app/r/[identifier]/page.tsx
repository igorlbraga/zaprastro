import { Lead } from "@/generated/prisma/client";
import { encode } from "@/lib/hashids";
import prisma from "@/lib/prisma";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

export default async function Page({ params, searchParams }) {
  const header = await headers();
  const ip = header.get("x-forwarded-for") || header.get("x-real-ip");
  const site = header.get("referer")
    ? new URL(header.get("referer") as string).hostname
    : null;

  const { identifier } = await params;

  if (!identifier) return notFound();

  return (
    <Suspense fallback={<SearchingAgent />}>
      <TrackComponent
        identifier={identifier}
        ip={ip}
        site={site}
        searchParams={await searchParams}
      />
    </Suspense>
  );
}

async function TrackComponent({
  identifier,
  searchParams,
  ip,
  site,
}: {
  identifier: string;
  searchParams: Record<string, string>;
  ip: string | null;
  site: string | null;
}) {
  const link = await prisma.link.findUnique({
    where: { alias: identifier },
    include: { instance: true },
  });

  if (!link) return notFound();

  const orConditions: any[] = [];

  if (searchParams.gclid) orConditions.push({ gclid: searchParams.gclid });

  if (searchParams.wbraid) orConditions.push({ wbraid: searchParams.wbraid });

  if (searchParams.gbraid) orConditions.push({ gbraid: searchParams.gbraid });

  let lead: Lead | null = null;

  if (orConditions.length > 0)
    lead = await prisma.lead.findFirst({
      where: {
        OR: orConditions,
      },
    });

  if (!lead) {
    lead = await prisma.lead.create({
      data: {
        ip,
        site,
        source: searchParams.source,
        utm_source: searchParams.utm_source,
        utm_medium: searchParams.utm_medium,
        utm_term: searchParams.utm_term,
        gclid: searchParams.gclid,
        wbraid: searchParams.wbraid,
        gbraid: searchParams.gbraid,
        link: { connect: { id: link.id } },
      },
    });
  }
  const message = `${link.initialMessage}\n\nCódigo: ${encode(
    "R",
    lead.leadId,
  ).toUpperCase()}`;

  const redirectUrl = new URL("/send", "https://api.whatsapp.com");

  const rSearchParams = redirectUrl.searchParams;

  rSearchParams.append("phone", link.instance.phone);
  rSearchParams.append("text", message);

  return redirect(redirectUrl.toString());
}
function SearchingAgent() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-xl text-gray-700">
          Procurando o próximo atendente disponível...
        </p>
      </div>
    </div>
  );
}
