import { useState } from "react";
import {
  MarkdownTextPrimitive,
  type CodeHeaderProps,
  type SyntaxHighlighterProps,
} from "@assistant-ui/react-markdown";
import { Highlight, themes } from "prism-react-renderer";
function CodeHeader({ code, language }: CodeHeaderProps) {
  const [label, set] = useState("Copy code");
  return (
    <div className="flex justify-between text-xs mt-3">
      {language}
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(code);
            set("Copied");
          } catch {
            set("Copy failed");
          }
          setTimeout(() => set("Copy code"), 2000);
        }}
      >
        {label}
      </button>
    </div>
  );
}
function SyntaxHighlighter({ code, language }: SyntaxHighlighterProps) {
  return (
    <Highlight theme={themes.vsDark} code={code} language={language}>
      {({ tokens, style, getTokenProps }) => (
        <pre style={style}>
          <code>
            {tokens.map((line, i) => (
              <span key={i}>
                {line.map((token, j) => (
                  <span key={j} {...getTokenProps({ token })} />
                ))}
                {"\n"}
              </span>
            ))}
          </code>
        </pre>
      )}
    </Highlight>
  );
}
export default function Markdown() {
  return (
    <MarkdownTextPrimitive
      className="space-y-2"
      disallowedElements={["img", "a"]}
      unwrapDisallowed
      components={{ CodeHeader, SyntaxHighlighter }}
    />
  );
}
