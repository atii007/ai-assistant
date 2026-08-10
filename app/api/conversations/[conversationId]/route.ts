import {
  deleteConversationController,
  getConversationController,
} from "@/server/controllers/conversationController";

interface RouteContext {
  params: Promise<{
    conversationId: string;
  }>;
}

export async function GET(request: Request, context: RouteContext) {
  const { conversationId } = await context.params;

  return getConversationController(conversationId);
}

export async function DELETE(request: Request, context: RouteContext) {
  const { conversationId } = await context.params;

  return deleteConversationController(conversationId);
}
