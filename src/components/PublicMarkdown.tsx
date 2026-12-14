import Markdown from "react-markdown";
import gfm from "remark-gfm";

export default function PublicMarkdown({ body }: { body: string }) {
  return (
    <Markdown skipHtml remarkPlugins={[gfm]}>
      {body}
    </Markdown>
  );
}
