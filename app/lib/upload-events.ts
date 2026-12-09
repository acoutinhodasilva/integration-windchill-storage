export type UploadLogLevel = 'info' | 'success' | 'error'

/** One line of a real-time upload log, streamed as NDJSON by the step APIs. */
export type UploadLogEvent = {
  ts: string
  level: UploadLogLevel
  message: string
}

export function logEvent(
  level: UploadLogLevel,
  message: string,
): UploadLogEvent {
  return { ts: new Date().toISOString(), level, message }
}

/** Parses a newline-delimited JSON stream into UploadLogEvent objects. */
export async function* readNdjson(
  body: ReadableStream<Uint8Array>,
): AsyncGenerator<UploadLogEvent> {
  for await (const line of readLines(body)) {
    yield JSON.parse(line) as UploadLogEvent
  }
}

/** Yields non-empty lines from a byte stream as they arrive. */
export async function* readLines(
  body: ReadableStream<Uint8Array>,
): AsyncGenerator<string> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffered = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffered += decoder.decode(value, { stream: true })
    const lines = buffered.split('\n')
    buffered = lines.pop() ?? ''

    for (const line of lines) {
      if (line.trim()) yield line
    }
  }

  buffered += decoder.decode()
  if (buffered.trim()) yield buffered
}
