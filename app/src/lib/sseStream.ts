// Provided code: you do not need to change this file.
//
// Opens an SSE stream (GET /events) and hands each complete block of text to
// onBlock. React Native's fetch() cannot read a response while it is still
// arriving, so this uses XMLHttpRequest, whose responseText grows as the
// server writes. Blocks end with an empty line ("\n\n").
//
// Comment blocks (lines starting with ":") are keep-alives and are skipped.
// Your Task 6 (readTimerEvent) turns each block into the text on screen.

export type SseHandle = { close: () => void };

export function openSse(
  url: string,
  onBlock: (block: string) => void,
  onError: (message: string) => void,
): SseHandle {
  const xhr = new XMLHttpRequest();
  let read = 0; // how much of responseText we have already handled
  let closed = false;

  xhr.open('GET', url);
  xhr.setRequestHeader('Accept', 'text/event-stream');
  xhr.setRequestHeader('Cache-Control', 'no-cache');

  xhr.onreadystatechange = () => {
    if (closed) return;
    if (xhr.readyState >= XMLHttpRequest.LOADING && xhr.status === 200) {
      const text = xhr.responseText;
      let end = text.indexOf('\n\n', read);
      while (end !== -1) {
        const block = text.slice(read, end).trim();
        read = end + 2;
        if (block && !block.split('\n').every((line) => line.startsWith(':'))) onBlock(block);
        end = text.indexOf('\n\n', read);
      }
    }
    if (xhr.readyState === XMLHttpRequest.DONE) {
      onError(xhr.status === 200 ? 'The server closed the stream' : `Stream failed (${xhr.status || 'no connection'})`);
    }
  };
  xhr.send();

  return {
    close: () => {
      closed = true;
      xhr.abort();
    },
  };
}
