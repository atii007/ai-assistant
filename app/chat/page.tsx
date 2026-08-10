import { Metadata } from "next";
import { ChatLayout } from "@/components/chat/ChatLayout";

export const metadata: Metadata = {
  title: "HRMS AI Assistant | Knowledge & Policy Assistant",
  description:
    "Ask questions about HRMS processes, leave policies, attendance, and employee handbook.",
};

export default function ChatPage() {
  return <ChatLayout />;
}
