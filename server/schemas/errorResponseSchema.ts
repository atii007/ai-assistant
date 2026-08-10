import z from "zod";

export const errorResponseSchema = z.object({
  success: z.literal(false),
  message: z.string(),
});

export type ErrorResponse = z.infer<typeof errorResponseSchema>;
