import type { ChatModelAdapter } from "@assistant-ui/react";
import type { Page } from "./Migi";

export function starters({ title, kind }: Page) {
  return [
    kind === "project"
      ? `What engineering decisions shaped ${title}?`
      : kind === "article"
        ? `What are the key ideas in “${title}”?`
        : `What should I explore on the ${title} page?`,
    "Show me a code example",
  ];
}

export function preview(page: Page): ChatModelAdapter {
  const failed = new Set<string>();
  return {
    async *run({ messages, abortSignal }) {
      const last = messages.at(-1);
      const prompt = last?.content.find((p) => p.type === "text")?.text ?? "";
      if (
        !navigator.onLine ||
        (prompt === "/error" && last && !failed.has(last.id))
      ) {
        if (last) failed.add(last.id);
        yield {
          content: [
            { type: "text", text: "Preview interrupted. Please retry." },
          ],
          status: {
            type: "incomplete",
            reason: "error",
            error: "Preview unavailable",
          },
        };
        return;
      }
      const answer = /code/i.test(prompt)
        ? "**Preview** · Here’s a standalone TypeScript example for counting words.\n\n```typescript\nconst count = (text: string) =>\n  text.match(/\\S+/g)?.length ?? 0;\n```"
        : `**Preview** · You’re reading ${page.title.replace(/[^\p{L}\p{N} ]/gu, "\\$&")}. I can’t answer factual questions yet.\n\n` +
          (page.kind === "project"
            ? "Try looking for the problem, the design constraints and the trade-offs in this project."
            : page.kind === "article"
              ? "As you read, look for the main argument and the examples that support it."
              : "Explore **Projects** for engineering work or **Articles** for technical writing.");
      for (let i = 4; i < answer.length + 4; i += 4) {
        await new Promise((resolve) => setTimeout(resolve, 45));
        if (abortSignal.aborted) return;
        yield { content: [{ type: "text", text: answer.slice(0, i) }] };
      }
    },
  };
}
