import mongoose, { Model, Schema, Document as MongooseDocument } from "mongoose";

export interface IKnowledgeDocument extends MongooseDocument {
  _id: mongoose.Types.ObjectId;
  documentId: string;
  workspaceId: string;
  fileName: string;
  originalFileName: string;
  fileType: "pdf" | "markdown" | "text";
  mimeType: string;
  fileSize: number;
  sourceType: string;
  title: string;
  status: "uploaded" | "processing" | "ready" | "failed";
  chunkCount: number;
  embeddingStatus: "pending" | "processing" | "completed" | "failed";
  errorMessage?: string;
  createdAt: Date;
  updatedAt: Date;
}

const KnowledgeDocumentSchema = new Schema<IKnowledgeDocument>(
  {
    documentId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    workspaceId: {
      type: String,
      required: true,
      index: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    originalFileName: {
      type: String,
      required: true,
    },
    fileType: {
      type: String,
      enum: ["pdf", "markdown", "text"],
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    sourceType: {
      type: String,
      default: "user_upload",
      index: true,
    },
    title: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["uploaded", "processing", "ready", "failed"],
      default: "uploaded",
      index: true,
    },
    chunkCount: {
      type: Number,
      default: 0,
    },
    embeddingStatus: {
      type: String,
      enum: ["pending", "processing", "completed", "failed"],
      default: "pending",
    },
    errorMessage: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);

const KnowledgeDocument: Model<IKnowledgeDocument> =
  mongoose.models.KnowledgeDocument ||
  mongoose.model<IKnowledgeDocument>("KnowledgeDocument", KnowledgeDocumentSchema);

export default KnowledgeDocument;
