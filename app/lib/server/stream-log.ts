import { logEvent, readLines, type UploadLogLevel } from '../upload-events'

/** Convenience so services can write `log('info', 'message')`. */
export type Log = (level: UploadLogLevel, message: string) => void

export type LoggedTask = (log: Log) => Promise<void>

/**
 * Runs a task and streams its log back as NDJSON while it executes. Any
 * thrown error becomes a final `error` line instead of a failed response.
 */
export function streamLog(task: LoggedTask): Response {
  const encoder = new TextEncoder()

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const log: Log = (level, message) => {
        controller.enqueue(
          encoder.encode(JSON.stringify(logEvent(level, message)) + '\n'),
        )
      }

      try {
        await task(log)
      } catch (error) {
        log('error', `Request failed: ${describeError(error)}`)
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Accel-Buffering': 'no',
    },
  })
}

/** Reads the uploaded `file` field or returns a 400 response. */
export async function readUploadedFile(
  request: Request,
): Promise<File | Response> {
  const formData = await request.formData()
  const file = formData.get('file')

  if (!(file instanceof File)) {
    return Response.json({ error: 'Missing "file" field' }, { status: 400 })
  }
  return file
}

/** Extracts the token from an incoming `Authorization: Bearer <token>` header. */
export function readBearerToken(request: Request): string | undefined {
  const match = request.headers.get('authorization')?.match(/^Bearer\s+(.+)$/i)
  return match?.[1].trim() || undefined
}

/**
 * Performs an HTTP request and relays status, headers and every body chunk
 * to the log as they arrive. Throws on non-2xx.
 */
export async function relayRequest(
  url: string,
  init: RequestInit,
  log: Log,
  serviceName: string,
) {
  log('info', `${init.method ?? 'GET'} ${url}`)

  const started = Date.now()
  const response = await fetch(url, init)

  log(
    response.ok ? 'info' : 'error',
    `${serviceName} responded ${response.status} ${response.statusText} in ${Date.now() - started} ms`,
  )

  for (const [name, value] of response.headers) {
    log('info', `Header ${name}: ${value}`)
  }

  if (!response.body) {
    log('info', 'Response has no body')
  } else {
    for await (const line of readLines(response.body)) {
      log('info', `Body: ${line}`)
    }
  }

  if (!response.ok) {
    throw new Error(`${serviceName} returned ${response.status}`)
  }
}

/** Sends a file as multipart/form-data and relays the response to the log. */
export async function forwardFile(
  file: File,
  url: string,
  log: Log,
  serviceName: string,
) {
  const body = new FormData()
  body.append('file', file, file.name)
  await relayRequest(url, { method: 'POST', body }, log, serviceName)
}

/** Returns a logger that prefixes every message, for nested service calls. */
export function prefixLog(log: Log, prefix: string): Log {
  return (level, message) => log(level, `${prefix} ${message}`)
}

/** Emits a sequence of mock log lines with a small delay between them. */
export async function playMockSteps(log: Log, steps: string[], delayMs = 400) {
  for (const step of steps) {
    await sleep(delayMs)
    log('info', step)
  }
}

export function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function describeError(error: unknown) {
  return error instanceof Error ? error.message : String(error)
}
