import { isHttpError } from "http-errors";
import { NextRequest, NextResponse } from "next/server";
import { ZodError, ZodSchema } from "zod";
import { IntrinsicException } from "./intrinsic-exception";

type RouteContext<B = any, Q = any> = {
  params: Record<string, string>;
  searchParams: Q;
  body: B;
  // session: any;
};

type RouteHandler<B, Q> = (
  req: NextRequest,
  context: RouteContext<B, Q>,
) => Promise<
  NextResponse | Response | string | { message?: string; [key: string]: any }
>;

interface RouteOptions<B, Q> {
  public?: boolean;
  body?: ZodSchema<B>;
  query?: ZodSchema<Q>;
}

export function createRoute<B = any, Q = any>(
  handler: RouteHandler<B, Q>,
  options: RouteOptions<B, Q> = {},
) {
  return async (req: NextRequest, context: any) => {
    try {
      // const session = await auth();

      // console.info(`[User] ${session?.user?.name || "Não Autenticado"}`);

      // // if (!options.public && !session)
      // //   throw createHttpError.Unauthorized("Não autorizado");

      let parsedBody: any = undefined;
      let parsedQuery: any = undefined;

      if (options.body && req.method !== "GET") {
        const json = await req.json();
        console.log(`[RequestBody]`, JSON.stringify(json, null, 2));
        parsedBody = await options.body.parseAsync(json);
      }

      if (options.query) {
        const searchParamsObj = Object.fromEntries(req.nextUrl.searchParams);
        parsedQuery = await options.query.parseAsync(searchParamsObj);
      }

      const res = await handler(req, {
        params: await context.params,
        searchParams: parsedQuery,
        body: parsedBody,
        // session,
      });

      if (res instanceof NextResponse || res instanceof Response) return res;

      const statusCode = req.method === "POST" ? 201 : 200;

      let responseData: any = null;

      if (typeof res === "string")
        responseData = { message: res, status: statusCode };
      else {
        const { message, ...data } = res;

        responseData = {
          message: message || "Operação realizada com sucesso",
          data: data,
        };
      }

      console.log(`[ResponseBody] ${JSON.stringify(responseData, null, 2)}`);

      return NextResponse.json(responseData, {
        status: req.method === "POST" ? 201 : 200,
      });
    } catch (error) {
      if (isHttpError(error)) {
        console.warn(`[${error.name}] ${error.message}`);
        return NextResponse.json(
          { error: error.message, status: error.statusCode },
          { status: error.statusCode },
        );
      }

      if (error instanceof ZodError) {
        const errors = error.flatten().fieldErrors;
        console.warn(`[${error.name}]`, JSON.stringify(errors, null, 2));
        return NextResponse.json(
          { error: "Campos invalidos", status: 400, errors },
          { status: 400 },
        );
      }

      if (IntrinsicException.isIntrinsicException(error))
        console.error(`[${error.name}] ${error.message}`);
      else if (error instanceof Error)
        console.error("[UnexpectedError]", error);
      else console.error("[UnexpectedError]", error);

      return NextResponse.json(
        { error: "Algo deu errado", status: 500 },
        { status: 500 },
      );
    }
  };
}
