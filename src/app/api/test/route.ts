import { createRoute } from "@/lib/router-handler";
import createHttpError from "http-errors";
import z from "zod";

const TestBodySchema = z.object({
  test: z.string(),
});

export const POST = createRoute(
  async (req, { body }) => {
    throw new createHttpError.Unauthorized("Test error handling");
    return `API Test Route is working! ${body.test}`;
  },
  {
    body: TestBodySchema,
  },
);
