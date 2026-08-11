import { NextResponse } from "next/server";
import databaseConnection from "@/database/connection";
import { chatRequestSchema } from "@/server/schemas/ai/chatRequestSchema";
import { chatResponseSchema } from "@/server/schemas/ai/chatResponseSchema";
import { errorResponseSchema } from "../schemas/errorResponseSchema";
import { chatService } from "../services/chatService";

export const chatController = async (request: Request) => {
  try {
    await databaseConnection();

    const body = await request.json();
    const validatedRequest = chatRequestSchema.parse(body);
    const result = await chatService(validatedRequest);

    const response = chatResponseSchema.parse({
      success: true,
      ...result,
    });

    return NextResponse.json(response);
  } catch (error) {
    console.error("AI chat failed:", error);

    const response = errorResponseSchema.parse({
      success: false,
      message: "Unable to process your question",
    });

    return NextResponse.json(response, {
      status: 500,
    });
  }
};
