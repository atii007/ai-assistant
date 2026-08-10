import { NextResponse } from "next/server";
import { knowledgeIngestionResponseSchema } from "../schemas/knowledge/knowledgeResponseSchema";
import { ingestKnowledgeDocuments } from "../services/knowledgeService";
import { errorResponseSchema } from "../schemas/errorResponseSchema";

export const ingestKnowledgeController = async () => {
  try {
    const result = await ingestKnowledgeDocuments();

    const response = knowledgeIngestionResponseSchema.parse({
      success: true,
      ...result,
      message: "Knowledge document ingested successfully",
    });

    return NextResponse.json(response);
  } catch (error) {
    console.error("Knowledge ingestion failed:", error);

    const response = errorResponseSchema.parse({
      success: false,
      message: "Knowledge ingestion failed",
    });

    return NextResponse.json(response, {
      status: 500,
    });
  }
};
