import { NextRequest, NextResponse } from "next/server";
import { searchRequestSchema } from "../schemas/search/searchRequestSchema";
import { searchResponseSchema } from "../schemas/search/searchResponseSchema";
import { searchKnowledge } from "../services/searchService";
import { errorResponseSchema } from "../schemas/errorResponseSchema";

export const searchKnowledgeController = async (request: NextRequest) => {
  try {
    const body = await request.json();

    const input = searchRequestSchema.parse(body);

    const results = await searchKnowledge(input);

    const response = searchResponseSchema.parse({
      success: true,
      results,
    });

    return NextResponse.json(response);
  } catch (error) {
    console.error("Knowledge search failed:", error);

    const response = errorResponseSchema.parse({
      success: false,
      message: "Knowledge search failed",
    });

    return NextResponse.json(response, {
      status: 500,
    });
  }
};
