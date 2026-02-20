import { z } from "zod";

export const createRequestSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(5),
});