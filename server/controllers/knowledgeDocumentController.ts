import { NextResponse } from "next/server";
import databaseConnection from "@/database/connection";
import {
  uploadAndProcessDocument,
  listWorkspaceKnowledgeDocuments,
  getWorkspaceKnowledgeDocumentDetail,
  deleteWorkspaceKnowledgeDocument,
} from "../services/knowledgeDocumentService";
import {
  knowledgeDocumentUploadResponseSchema,
  knowledgeDocumentListResponseSchema,
  knowledgeDocumentDetailResponseSchema,
  knowledgeDocumentDeleteResponseSchema,
} from "../schemas/knowledge/knowledgeDocumentSchema";
import { errorResponseSchema } from "../schemas/errorResponseSchema";

export const uploadKnowledgeDocumentController = async (request: Request) => {
  try {
    await databaseConnection();

    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      const response = errorResponseSchema.parse({
        success: false,
        message: "No file provided in request. Please upload a 'file' field.",
      });
      return NextResponse.json(response, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const document = await uploadAndProcessDocument(
      buffer,
      file.name,
      file.type || "application/octet-stream",
      file.size,
    );

    const response = knowledgeDocumentUploadResponseSchema.parse({
      success: true,
      document,
      message: "Knowledge document uploaded and processed successfully",
    });

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.info("Document upload failed:", error);

    const errorMessage =
      error instanceof Error ? error.message : "Document upload failed";

    const response = errorResponseSchema.parse({
      success: false,
      message: errorMessage,
    });

    return NextResponse.json(response, { status: 400 });
  }
};

export const listKnowledgeDocumentsController = async () => {
  try {
    await databaseConnection();

    const documents = await listWorkspaceKnowledgeDocuments();

    const response = knowledgeDocumentListResponseSchema.parse({
      success: true,
      documents,
    });

    return NextResponse.json(response);
  } catch (error) {
    console.info("List knowledge documents failed:", error);

    const response = errorResponseSchema.parse({
      success: false,
      message: "Failed to list knowledge documents",
    });

    return NextResponse.json(response, { status: 500 });
  }
};

export const getKnowledgeDocumentController = async (documentId: string) => {
  try {
    await databaseConnection();

    const result = await getWorkspaceKnowledgeDocumentDetail(documentId);

    const response = knowledgeDocumentDetailResponseSchema.parse({
      success: true,
      ...result,
    });

    return NextResponse.json(response);
  } catch (error) {
    console.info(`Get document ${documentId} failed:`, error);

    const errorMessage =
      error instanceof Error ? error.message : "Failed to retrieve document";

    const response = errorResponseSchema.parse({
      success: false,
      message: errorMessage,
    });

    return NextResponse.json(response, {
      status: errorMessage.includes("not found") ? 404 : 500,
    });
  }
};

export const deleteKnowledgeDocumentController = async (documentId: string) => {
  try {
    await databaseConnection();

    const result = await deleteWorkspaceKnowledgeDocument(documentId);

    const response = knowledgeDocumentDeleteResponseSchema.parse({
      success: true,
      ...result,
    });

    return NextResponse.json(response);
  } catch (error) {
    console.info(`Delete document ${documentId} failed:`, error);

    const errorMessage =
      error instanceof Error ? error.message : "Failed to delete document";

    const response = errorResponseSchema.parse({
      success: false,
      message: errorMessage,
    });

    return NextResponse.json(response, {
      status: errorMessage.includes("not found") ? 404 : 500,
    });
  }
};
