import { randomUUID } from "crypto";
import { getTemporaryWorkspaceId } from "../utils/tempWorkspace";
import { generateDocumentEmbedding } from "../utils/embeddings";
import { processDocumentFile } from "./documentProcessingService";
import {
  createKnowledgeDocument,
  findKnowledgeDocumentByDocumentIdAndWorkspaceId,
  findKnowledgeDocumentsByWorkspaceId,
  deleteKnowledgeDocumentByDocumentIdAndWorkspaceId,
  updateKnowledgeDocumentStatus,
} from "../repositories/knowledgeDocumentRepository";
import {
  createMany,
  deleteKnowledgeChunksByDocumentIdAndWorkspaceId,
  findKnowledgeChunksByDocumentIdAndWorkspaceId,
} from "../repositories/knowledgeRepository";
import { IKnowledgeDocument } from "../models/KnowledgeDocument";

const MAX_FILE_SIZE_MB = parseInt(process.env.MAX_UPLOAD_FILE_SIZE_MB || "10", 10);
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export const detectFileType = (
  fileName: string,
  mimeType: string,
): "pdf" | "markdown" | "text" | null => {
  const ext = fileName.split(".").pop()?.toLowerCase();

  if (ext === "pdf" || mimeType === "application/pdf") {
    return "pdf";
  }

  if (
    ext === "md" ||
    ext === "markdown" ||
    mimeType === "text/markdown" ||
    mimeType === "text/x-markdown"
  ) {
    return "markdown";
  }

  if (
    ext === "txt" ||
    mimeType === "text/plain" ||
    mimeType === "application/octet-stream"
  ) {
    return "text";
  }

  return null;
};

export const uploadAndProcessDocument = async (
  fileBuffer: Buffer,
  fileName: string,
  mimeType: string,
  fileSize: number,
) => {
  const workspaceId = getTemporaryWorkspaceId();

  if (!fileBuffer || fileBuffer.length === 0) {
    throw new Error("Uploaded file is empty");
  }

  if (fileSize > MAX_FILE_SIZE_BYTES) {
    throw new Error(`File size exceeds maximum allowed size of ${MAX_FILE_SIZE_MB}MB`);
  }

  const fileType = detectFileType(fileName, mimeType);
  if (!fileType) {
    throw new Error(
      "Unsupported file format. Please upload a PDF (.pdf), Markdown (.md), or Plain Text (.txt) file.",
    );
  }

  const documentId = `doc_${Date.now()}_${randomUUID().slice(0, 8)}`;
  const title = fileName.replace(/\.[^/.]+$/, "");

  // Create document record in "processing" state
  const initialDoc = await createKnowledgeDocument({
    documentId,
    workspaceId,
    fileName,
    originalFileName: fileName,
    fileType,
    mimeType,
    fileSize,
    sourceType: "user_upload",
    title,
    status: "processing",
    embeddingStatus: "processing",
    chunkCount: 0,
  });

  try {
    // 1. Extract and chunk content
    const extractedChunks = await processDocumentFile(
      fileBuffer,
      fileName,
      fileType,
    );

    if (extractedChunks.length === 0) {
      throw new Error("Could not extract any readable content or chunks from document");
    }

    // 2. Generate embeddings for each chunk
    const chunksWithEmbeddings = [];

    for (const chunk of extractedChunks) {
      const embedding = await generateDocumentEmbedding(
        chunk.title,
        chunk.content,
      );

      chunksWithEmbeddings.push({
        documentId,
        workspaceId,
        sourceType: "user_upload",
        title: chunk.title,
        content: chunk.content,
        section: chunk.section,
        subsection: chunk.subsection,
        chunkIndex: chunk.chunkIndex,
        embedding,
      });
    }

    // 3. Save chunks in DB
    await createMany(chunksWithEmbeddings);

    // 4. Update document status to ready
    const updatedDoc = await updateKnowledgeDocumentStatus(
      documentId,
      workspaceId,
      {
        status: "ready",
        embeddingStatus: "completed",
        chunkCount: chunksWithEmbeddings.length,
      },
    );

    return updatedDoc || initialDoc;
  } catch (error) {
    const errorMsg =
      error instanceof Error ? error.message : "Document processing failed";

    // Clean up partial chunks if any
    await deleteKnowledgeChunksByDocumentIdAndWorkspaceId(
      documentId,
      workspaceId,
    );

    // Mark document as failed
    await updateKnowledgeDocumentStatus(documentId, workspaceId, {
      status: "failed",
      embeddingStatus: "failed",
      errorMessage: errorMsg,
    });

    throw new Error(errorMsg);
  }
};

export const listWorkspaceKnowledgeDocuments = async (): Promise<
  IKnowledgeDocument[]
> => {
  const workspaceId = getTemporaryWorkspaceId();
  return await findKnowledgeDocumentsByWorkspaceId(workspaceId);
};

export const getWorkspaceKnowledgeDocumentDetail = async (
  documentId: string,
) => {
  const workspaceId = getTemporaryWorkspaceId();

  const document = await findKnowledgeDocumentByDocumentIdAndWorkspaceId(
    documentId,
    workspaceId,
  );

  if (!document) {
    throw new Error("Document not found");
  }

  const chunks = await findKnowledgeChunksByDocumentIdAndWorkspaceId(
    documentId,
    workspaceId,
  );

  return {
    document,
    chunks: chunks.map((c) => ({
      chunkIndex: c.chunkIndex,
      title: c.title,
      section: c.section,
      subsection: c.subsection,
      content: c.content,
    })),
  };
};

export const deleteWorkspaceKnowledgeDocument = async (documentId: string) => {
  const workspaceId = getTemporaryWorkspaceId();

  const document = await findKnowledgeDocumentByDocumentIdAndWorkspaceId(
    documentId,
    workspaceId,
  );

  if (!document) {
    throw new Error("Document not found in workspace");
  }

  // Delete chunks first
  await deleteKnowledgeChunksByDocumentIdAndWorkspaceId(
    documentId,
    workspaceId,
  );

  // Delete document record
  await deleteKnowledgeDocumentByDocumentIdAndWorkspaceId(
    documentId,
    workspaceId,
  );

  return {
    documentId,
    message: "Knowledge document and associated chunks deleted successfully",
  };
};
