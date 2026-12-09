import mongoose, { Schema, type Document } from "mongoose";

const ChatMessageSchema = new Schema(
  {
    role: { type: String, enum: ["user", "assistant", "system"], required: true },
    content: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    action: {
      type: {
        type: String,
        enum: ["add_node", "remove_node", "edit_node", "add_edge", "remove_edge"],
      },
      payload: { type: Schema.Types.Mixed },
    },
  },
  { _id: false }
);

export interface IChatHistory extends Document {
  userId: string;
  roadmapId: string;
  messages: Array<{
    role: string;
    content: string;
    timestamp: Date;
    action?: { type: string; payload: unknown };
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const ChatHistorySchema = new Schema(
  {
    userId: { type: String, required: true },
    roadmapId: { type: String, required: true },
    messages: { type: [ChatMessageSchema], default: [] },
  },
  { timestamps: true }
);

ChatHistorySchema.index({ userId: 1, roadmapId: 1 });

export const ChatHistory =
  mongoose.models.ChatHistory ||
  mongoose.model<IChatHistory>("ChatHistory", ChatHistorySchema);
