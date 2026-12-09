'use client'

import { useEffect, useRef, useState } from 'react'
import styles from './step-panel.module.css'
import { logEvent, readNdjson, type UploadLogEvent } from './lib/upload-events'

type StepStatus = 'idle' | 'running' | 'done' | 'failed'

type Props = {
  title: string
  description: string
  /** Label of the button that runs the step. */
  actionLabel: string
  /** Performs the request; the response body must be an NDJSON log stream. */
  request: () => Promise<Response>
  /** False while a previous step still has to complete. */
  enabled: boolean
  /** Message shown while the step cannot run yet. */
  blockedMessage?: string
  /** False when the step has what it needs but something is missing (e.g. no file). */
  canRun?: boolean
  doneMessage: string
  /** Changing this value resets the step (e.g. a new file was chosen). */
  resetKey?: unknown
  onComplete?: () => void
  /** Extra controls rendered next to the action button. */
  children?: React.ReactNode
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-US', { hour12: false })
}

export function StepPanel({
  title,
  description,
  actionLabel,
  request,
  enabled,
  blockedMessage,
  canRun = true,
  doneMessage,
  resetKey,
  onComplete,
  children,
}: Props) {
  const logRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<StepStatus>('idle')
  const [log, setLog] = useState<UploadLogEvent[]>([])

  useEffect(() => {
    setStatus('idle')
    setLog([])
  }, [resetKey])

  useEffect(() => {
    const element = logRef.current
    if (element) element.scrollTop = element.scrollHeight
  }, [log])

  async function handleRun() {
    setLog([logEvent('info', `${actionLabel}…`)])
    setStatus('running')

    const append = (event: UploadLogEvent) =>
      setLog((current) => [...current, event])

    try {
      const response = await request()
      if (!response.ok || !response.body) {
        throw new Error(`Request failed with status ${response.status}`)
      }

      let failed = false
      for await (const event of readNdjson(response.body)) {
        if (event.level === 'error') failed = true
        append(event)
      }

      setStatus(failed ? 'failed' : 'done')
      if (!failed) onComplete?.()
    } catch (error) {
      append(
        logEvent('error', error instanceof Error ? error.message : String(error)),
      )
      setStatus('failed')
    }
  }

  const running = status === 'running'

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.description}>{description}</p>
      </header>

      <div className={styles.actions}>
        {children}
        <button
          type="button"
          className={`${styles.button} ${styles.primary}`}
          onClick={handleRun}
          disabled={!enabled || !canRun || running || status === 'done'}
        >
          {running ? 'Running…' : actionLabel}
        </button>
      </div>

      <p className={styles.status}>
        {!enabled && blockedMessage}
        {enabled && status === 'idle' && (canRun ? 'Ready.' : 'Choose a file to continue.')}
        {enabled && status === 'running' && 'Request in progress…'}
        {enabled && status === 'done' && (
          <span className={styles.ready}>{doneMessage}</span>
        )}
        {enabled && status === 'failed' && (
          <span className={styles.error}>Failed. You can retry.</span>
        )}
      </p>

      <div ref={logRef} className={styles.log} role="log" aria-live="polite">
        {log.length === 0 && (
          <div className={styles.placeholder}>
            Response log will appear here.
          </div>
        )}
        {log.map((event, index) => (
          <div key={index} className={`${styles.line} ${styles[event.level]}`}>
            <span className={styles.time}>{formatTime(event.ts)}</span>
            <span>{event.message}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
