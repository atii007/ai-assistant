import { chatController } from "@/server/controllers/chatController";

export async function POST(request: Request) {
  return chatController(request);
}
