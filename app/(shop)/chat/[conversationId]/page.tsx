import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ChatClient } from "@/components/chat/ChatClient";

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ conversationId: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const { conversationId } = await params;
  return <ChatClient conversationId={conversationId} />;
}
