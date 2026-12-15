import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import "./chat.css";

export type Page = {
  title: string;
  slug?: string;
  kind: "article" | "project" | "overview";
};
const Chat = lazy(() =>
  import("./Chat").catch(() => ({
    default: () => (
      <p role="alert">
        Chat could not load.{" "}
        <button onClick={() => location.reload()}>Reload page</button>
      </p>
    ),
  })),
);
const openKey = "migi.open";

export default function Migi({
  page,
  disclosure = "Preview only. Messages stay in this tab’s session. Clear history to remove all chats.",
}: {
  page: Page;
  disclosure?: string;
}) {
  const [open, setOpen] = useState(false);
  const [generation, remount] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const focus = useRef(false);
  function toggle(show: boolean) {
    focus.current = true;
    setOpen(show);
    if (show) setLoaded(true);
    try {
      sessionStorage.setItem(openKey, String(show));
    } catch {}
  }
  useEffect(() => {
    function restore(event?: PageTransitionEvent) {
      if (event?.persisted) remount((n) => n + 1);
      try {
        const show = sessionStorage.getItem(openKey) === "true";
        setOpen(show);
        if (show) setLoaded(true);
      } catch {}
    }
    restore();
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);
  useEffect(() => {
    if (focus.current) {
      (open ? panel : launcher).current?.focus({ preventScroll: true });
      focus.current = false;
    }
    if (!open) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) toggle(false);
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [open]);
  return (
    <div className="migi print:hidden">
      <button
        ref={launcher}
        hidden={open}
        className="fixed right-4 bottom-24 sm:bottom-5 z-40 rounded-full bg-primary text-primary-foreground shadow-lg p-3"
        aria-label="Open Migi"
        aria-expanded={open}
        aria-controls="migi"
        onClick={() => toggle(true)}
      >
        <MessageCircle />
      </button>
      <aside
        hidden={!open}
        id="migi"
        ref={panel}
        tabIndex={-1}
        aria-label="Migi"
        className="fixed z-40 bg-card text-card-foreground border shadow-xl text-sm flex flex-col gap-2 p-4"
      >
        <div className="flex items-center gap-2">
          <strong className="text-lg">Migi</strong>
          <span className="rounded-full bg-muted px-2">Mock preview</span>
          <button
            className="ml-auto p-2"
            aria-label="Close Migi"
            onClick={() => toggle(false)}
          >
            <X size={20} />
          </button>
        </div>
        <p className="text-xs">{disclosure}</p>
        {loaded && (
          <Suspense fallback={<p role="status">Loading Migi…</p>}>
            <Chat key={generation} page={page} />
          </Suspense>
        )}
      </aside>
    </div>
  );
}
