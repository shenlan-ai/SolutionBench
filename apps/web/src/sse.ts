export type StreamEvent = { id: string; event: string; data: string };

export async function consumeSSE(
  body: ReadableStream<Uint8Array>,
  onEvent: (event: StreamEvent) => boolean | void
) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let event: StreamEvent = { id: "", event: "message", data: "" };
  let data: string[] = [];
  const line = (value: string) => {
    if (!value) {
      const stop = data.length > 0 && onEvent({ ...event, data: data.join("\n") }) === false;
      event = { id: "", event: "message", data: "" };
      data = [];
      return stop;
    }
    if (value.startsWith(":")) return false;
    const separator = value.indexOf(":");
    const field = separator < 0 ? value : value.slice(0, separator);
    const content = separator < 0 ? "" : value.slice(separator + 1).replace(/^ /, "");
    if (field === "data") data.push(content);
    if (field === "event") event.event = content;
    if (field === "id" && !content.includes("\0")) event.id = content;
    return false;
  };
  try {
    while (true) {
      const chunk = await reader.read();
      buffer += decoder.decode(chunk.value, { stream: !chunk.done });
      let match: RegExpExecArray | null;
      while ((match = /\r\n|\n|\r/.exec(buffer))) {
        if (match[0] === "\r" && match.index === buffer.length - 1 && !chunk.done) break;
        const value = buffer.slice(0, match.index);
        buffer = buffer.slice(match.index + match[0].length);
        if (line(value)) { await reader.cancel(); return; }
      }
      if (chunk.done) return;
    }
  } finally {
    reader.releaseLock();
  }
}
