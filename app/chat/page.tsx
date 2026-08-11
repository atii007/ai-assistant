import { Metadata } from "next";
import { ChatLayout } from "@/components/chat/ChatLayout";

export const metadata: Metadata = {
  title: "AI Assistant | Universal Knowledge & Policy Assistant",
  description:
    "Instant, grounded answers across IT docs, car dealership specs, company SOPs, HR policies, and technical handbooks.",
};

export default function ChatPage() {
  return <ChatLayout />;
}
