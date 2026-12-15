import { lazy, Suspense, useState, useEffect, useMemo } from "react";
import {
  AssistantRuntimeProvider,
  useLocalRuntime,
  useAuiState,
  ThreadPrimitive as Thread,
  MessagePrimitive as Message,
  ComposerPrimitive as Composer,
  ActionBarPrimitive as Actions,
} from "@assistant-ui/react";
import { preview, starters } from "./preview";
import type { Page } from "./Migi";

const RichText = lazy(() =>
  import("./Markdown").catch(() => ({ default: PlainText })),
);
function PlainText() {
  const text = useAuiState((s) => (s.part.type === "text" ? s.part.text : ""));
  return <span className="whitespace-pre-wrap">{text}</span>;
}
function Markdown() {
  return (
    <Suspense fallback={<PlainText />}>
      <RichText />
    </Suspense>
  );
}
function Reply() {
  const status = useAuiState((s) => s.message.status);
  return (
    <Message.Root className="my-4">
      <strong>Migi · Preview</strong>
      <Message.Parts components={{ Text: Markdown }} />
      {status?.type === "incomplete" && (
        <p role="status">
          {status.reason === "error"
            ? "Unable to finish. Retry when online."
            : "Stopped"}
        </p>
      )}
      <Actions.Root className="flex gap-4 text-xs mt-2">
        <Actions.Copy>Copy reply</Actions.Copy>
        <Actions.Reload>Retry</Actions.Reload>
      </Actions.Root>
    </Message.Root>
  );
}
function Question() {
  return (
    <Message.Root className="ml-6 my-3 rounded-xl bg-muted p-3 whitespace-pre-wrap">
      <Message.Parts />
    </Message.Root>
  );
}
function Conversation({ page, online }: { page: Page; online: boolean }) {
  const busy = useAuiState((s) => s.thread.isRunning);
  const complete = useAuiState(
    (s) => s.thread.messages.at(-1)?.status?.type === "complete",
  );
  return (
    <Thread.Root className="flex flex-col flex-1 min-h-40 gap-2">
      <Thread.Viewport
        className="flex-1 overflow-y-auto overscroll-contain px-1"
        tabIndex={0}
        role="region"
        aria-label="Messages"
      >
        <Thread.Messages
          components={{ AssistantMessage: Reply, UserMessage: Question }}
        />
        {!busy && online && (
          <div className="grid gap-2 my-3">
            {starters(page).map((prompt) => (
              <Thread.Suggestion
                key={prompt}
                prompt={prompt}
                send
                className="text-left border rounded-xl p-2 hover:bg-muted"
              >
                {prompt}
              </Thread.Suggestion>
            ))}
          </div>
        )}
      </Thread.Viewport>
      <div className="text-xs" role="status">
        {!online
          ? "Offline · reconnect to chat"
          : busy
            ? "Migi is writing…"
            : complete
              ? "Response finished"
              : ""}
      </div>
      <Composer.Root className="flex items-center border rounded-xl p-2 gap-2">
        <Composer.Input
          className="min-w-0 flex-1 resize-none max-h-24"
          rows={1}
          maxLength={4000}
          aria-label="Message Migi"
          placeholder="Ask Migi…"
          disabled={!online || busy}
        />
        {busy ? (
          <Composer.Cancel className="p-2">Stop</Composer.Cancel>
        ) : (
          <Composer.Send
            disabled={!online}
            className="bg-primary text-primary-foreground rounded-lg p-2"
          >
            Send
          </Composer.Send>
        )}
      </Composer.Root>
    </Thread.Root>
  );
}

type Line = { role: "user" | "assistant"; content: string };
type History = { current: number; chats: Line[][] };
const key = "migi.preview.v1";
function empty(): History {
  return { current: 0, chats: [[]] };
}
function read(): History {
  try {
    const data = JSON.parse(sessionStorage.getItem(key) ?? "null");
    if (
      Number.isInteger(data?.current) &&
      Array.isArray(data.chats) &&
      data.chats[data.current] &&
      data.chats.every(
        (chat: Line[]) =>
          Array.isArray(chat) &&
          chat.every(
            (m) =>
              ["user", "assistant"].includes(m.role) &&
              typeof m.content === "string",
          ),
      )
    )
      return data;
  } catch {}
  return empty();
}
export default function Chat({ page }: { page: Page }) {
  const [history] = useState(read);
  const [current, setCurrent] = useState(history.current);
  const [localOnly, setLocalOnly] = useState(false);
  const [online, setOnline] = useState(navigator.onLine);
  const model = useMemo(() => preview(page), [page]);
  const runtime = useLocalRuntime(model, {
    initialMessages: history.chats[current],
  });
  function save() {
    try {
      sessionStorage.setItem(key, JSON.stringify(history));
    } catch {
      setLocalOnly(true);
    }
  }
  useEffect(() => {
    function network() {
      setOnline(navigator.onLine);
    }
    window.addEventListener("online", network);
    window.addEventListener("offline", network);
    // A cached document must never overwrite a newer tab snapshot.
    let active = true;
    function suspend() {
      active = false;
    }
    window.addEventListener("pagehide", suspend);
    const unsub = runtime.thread.subscribe(() => {
      if (!active) return;
      history.chats[history.current] = runtime.thread
        .getState()
        .messages.flatMap<Line>((m) => {
          if (m.role !== "assistant" && m.role !== "user") return [];
          const text = m.content
            .map((p) => (p.type === "text" ? p.text : ""))
            .join("");
          return [
            {
              role: m.role,
              content:
                text +
                (m.status?.type === "running" || m.status?.type === "incomplete"
                  ? "\n\n(Interrupted)"
                  : ""),
            },
          ];
        });
      save();
    });
    return () => {
      unsub();
      window.removeEventListener("pagehide", suspend);
      window.removeEventListener("online", network);
      window.removeEventListener("offline", network);
    };
  }, [runtime, history]);
  function select(index: number, clear = false) {
    runtime.thread.cancelRun();
    runtime.thread.composer.setText("");
    if (clear) {
      history.chats = [[]];
      try {
        sessionStorage.removeItem(key);
      } catch {
        setLocalOnly(true);
      }
    }
    history.current = index;
    if (!history.chats[index]) history.chats.push([]);
    runtime.thread.reset(history.chats[index]);
    setCurrent(index);
    save();
  }
  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <div className="flex flex-wrap gap-3 items-center text-xs border-b pb-2">
        <button onClick={() => select(history.chats.length)}>
          New conversation
        </button>
        {history.chats.length > 1 && (
          <select
            className="bg-card"
            aria-label="Conversation"
            value={current}
            onChange={(e) => select(Number(e.target.value))}
          >
            {history.chats.map((_, i) => (
              <option key={i} value={i}>
                Chat {i + 1}
              </option>
            ))}
          </select>
        )}
        <button className="ml-auto" onClick={() => select(0, true)}>
          Clear history
        </button>
      </div>
      {localOnly && (
        <p role="alert">
          Session storage unavailable. Changes may be lost on navigation.
        </p>
      )}
      <Conversation page={page} online={online} />
    </AssistantRuntimeProvider>
  );
}
