export const editions = [
  "so101-car-parking",
  "devday-exchange-tokyo-2026",
  "message-board-agents",
  "first-try-building-a-learned-orchestrator",
  "zero-cost-ai-slow-thinking-systems",
  "small-llm-plus-grounding-model",
  "understanding-nats-llm-training",
  "fine-tuning-vlm-for-pdf-ocr",
  "i-talk-to-claude-more-than-humans",
  "on-trust-context-and-language",
  "building-for-the-future",
  "hello-world",
];
export type Story = {
  title: string;
  slug: string;
  description: string;
  date: string;
};
export type ExhibitView =
  | { kind: "volume"; story: Story }
  | { kind: "pass"; index: number }
  | { kind: "valley" | "gate" | "pulse" };
export const issueDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
export function artwork(slug: string) {
  const index = editions.indexOf(slug);
  if (index < 0) return { backgroundColor: "#f5aa73" };
  return {
    backgroundImage: "url(/images/editions.webp)",
    backgroundSize: "300% 400%",
    backgroundPosition: `${(index % 3) * 50}% ${(Math.floor(index / 3) / 3) * 100}%`,
  };
}
