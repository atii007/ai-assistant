import mongoose, { Document, Model, Schema } from "mongoose";

export interface IConversation extends Document {
  conversationId: string;
  userId: string;
  title?: string;
  createdAt: Date;
  updatedAt: Date;
}

const conversationSchema = new Schema(
  {
    conversationId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    userId: {
      type: String,
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: false,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

const Conversation: Model<IConversation> =
  mongoose.models.Conversation ||
  mongoose.model<IConversation>("Conversation", conversationSchema);

export default Conversation;
