import mongoose, { Model, Schema } from "mongoose";

export interface IKnowledgeChunk extends Document {
  _id: mongoose.Types.ObjectId;
  documentId: string;
  sourceType: "hrms_documentation" | "employee_handbook";
  title: string;
  content: string;
  section: string;
  subsection?: string;
  chunkIndex: number;
  embedding?: number[];
}

const KnowledgeChunkSchema = new Schema<IKnowledgeChunk>(
  {
    documentId: {
      type: String,
      required: true,
      index: true,
    },

    sourceType: {
      type: String,
      enum: ["hrms_documentation", "employee_handbook"],
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
    },

    content: {
      type: String,
      required: true,
    },

    section: {
      type: String,
      required: true,
    },

    subsection: {
      type: String,
    },

    chunkIndex: {
      type: Number,
      required: true,
    },

    embedding: {
      type: [Number],
    },
  },
  {
    timestamps: true,
  },
);

const KnowledgeChunk: Model<IKnowledgeChunk> =
  mongoose.models.KnowledgeChunk ||
  mongoose.model<IKnowledgeChunk>("KnowledgeChunk", KnowledgeChunkSchema);

export default KnowledgeChunk;
