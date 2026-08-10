import { NextResponse } from "next/server";
import { generateKnowledgeEmbeddings } from "../services/embeddingsService";

export const generateKnowledgeEmbeddingsController = async () => {
  try {
    const result = await generateKnowledgeEmbeddings();

    return NextResponse.json({
      success: true,
      ...result,
      message: "Knowledge embeddings generated successfully",
    });
  } catch (error) {
    console.error("Knowledge embedding generation failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Knowledge embedding generation failed",
      },
      {
        status: 500,
      },
    );
  }
};
