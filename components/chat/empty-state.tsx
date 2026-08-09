"use client";

// Empty state — intentionally blank so the chat thread is clean on first load.
// The composer at the bottom is the only CTA needed.
export function EmptyState({ onSuggestion }: { onSuggestion: (t: string) => void }) {
  // no-op — kept to satisfy the prop interface without the noisy landing UI
  void onSuggestion;
  return <div className="flex-1" />;
}
