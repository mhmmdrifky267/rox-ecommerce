import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ChatClient } from "@/components/chat/ChatClient";

export default async function ChatPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return <ChatClient />;
}
