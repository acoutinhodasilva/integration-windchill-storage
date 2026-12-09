'use client'

import { useState } from 'react'
import styles from './page.module.css'
import { FilePicker } from './file-picker'
import { StepPanel } from './step-panel'

const UPLOAD_BLOCKED = 'Both health checks must pass before uploading.'

/**
 * Two independent health checks (WindChill Integration and Storage), then the
 * real upload through WindChill. The health checks can run in any order and
 * one failing does not block the other; only the upload waits for both.
 */
export function IntegrationFlow() {
  const [windchillHealthy, setWindchillHealthy] = useState(false)
  const [storageHealthy, setStorageHealthy] = useState(false)
  const [file, setFile] = useState<File | null>(null)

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
          doneMessage="Healthy."
          onComplete={() => setWindchillHealthy(true)}
        />
      </section>

      <section className={styles.panel}>
        <StepPanel
          title="Storage Microservice"
          description="Step 2 — health check of the Storage Microservice"
          actionLabel="Run health check"
          request={() => fetch('/api/storage/health')}
          enabled
          doneMessage="Healthy."
          onComplete={() => setStorageHealthy(true)}
        />
      </section>

      <section className={styles.panel}>
        <StepPanel
          title="WindChill upload"
          description="Step 3 — upload the file to WindChill, which stores it through the Storage Microservice"
          actionLabel="Upload to WindChill"
          request={uploadToWindchill}
          enabled={windchillHealthy && storageHealthy}
          blockedMessage={UPLOAD_BLOCKED}
          canRun={file !== null}
          doneMessage="Upload complete."
          resetKey={file}
        >
          <FilePicker file={file} onChange={setFile} />
        </StepPanel>
      </section>
    </main>
  )
}
