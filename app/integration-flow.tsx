'use client'

import { useState } from 'react'
import styles from './page.module.css'
import { FilePicker } from './file-picker'
import { StepPanel } from './step-panel'

const BLOCKED = 'Waiting for the previous step to complete.'

/**
 * Three sequential steps: health checks of the two services, then the real
 * upload through WindChill.
 */
export function IntegrationFlow() {
  const [completedSteps, setCompletedSteps] = useState(0)
  const [file, setFile] = useState<File | null>(null)

  const markComplete = (step: number) => () =>
    setCompletedSteps((current) => Math.max(current, step))

  function uploadToWindchill() {
    const body = new FormData()
    if (file) body.append('file', file, file.name)
    return fetch('/api/windchill', { method: 'POST', body })
  }

  return (
    <main className={styles.main}>
      <section className={styles.panel}>
        <StepPanel
          title="WindChill Integration"
          description="Step 1 — health check of the WindChill Integration Service"
          actionLabel="Run health check"
          request={() => fetch('/api/windchill-integration/health')}
          enabled
          blockedMessage={BLOCKED}
          doneMessage="Healthy — ready for the next step."
          onComplete={markComplete(1)}
        />
      </section>

      <section className={styles.panel}>
        <StepPanel
          title="Storage Microservice"
          description="Step 2 — health check of the Storage Microservice"
          actionLabel="Run health check"
          request={() => fetch('/api/storage/health')}
          enabled={completedSteps >= 1}
          blockedMessage={BLOCKED}
          doneMessage="Healthy — ready for the next step."
          onComplete={markComplete(2)}
        />
      </section>

      <section className={styles.panel}>
        <StepPanel
          title="WindChill upload"
          description="Step 3 — upload the file to WindChill, which stores it through the Storage Microservice"
          actionLabel="Upload to WindChill"
          request={uploadToWindchill}
          enabled={completedSteps >= 2}
          blockedMessage={BLOCKED}
          canRun={file !== null}
          doneMessage="Upload complete."
          resetKey={file}
          onComplete={markComplete(3)}
        >
          <FilePicker file={file} onChange={setFile} />
        </StepPanel>
      </section>
    </main>
  )
}
