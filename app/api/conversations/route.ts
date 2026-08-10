import { getConversationsController } from "@/server/controllers/conversationController";

export async function GET() {
  return getConversationsController();
}
