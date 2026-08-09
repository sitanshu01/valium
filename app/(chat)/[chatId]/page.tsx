"use client";

// This route is a placeholder for future deep-link support.
// For now, redirect to the main page which manages activeId via state.
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ChatPage({
  params,
}: {
  params: { chatId: string };
}) {
  const router = useRouter();

  useEffect(() => {
    // TODO: when backend is connected, load the conversation by chatId
    // and set it as active. For now, redirect to home.
    router.replace("/");
  }, [router]);

  return null;
}
