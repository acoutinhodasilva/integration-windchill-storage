import { healthCheck } from './health-check'
import { forwardFile, playMockSteps, sleep, type Log } from './stream-log'

const SERVICE_NAME = 'Storage Microservice'
const BASE_URL = process.env.STORAGE_SERVICE_URL

/** Health endpoints exposed by the Storage Microservice (readiness + liveness). */
const HEALTH_PATHS = ['/Health/ready', '/Health/live']

/** Step 2: health check of the Storage Microservice. */
export function checkStorageHealth(log: Log) {
  return healthCheck(
    {
      serviceName: SERVICE_NAME,
      baseUrl: BASE_URL,
      envVarName: 'STORAGE_SERVICE_URL',
      paths: HEALTH_PATHS,
      mockBodies: {
        '/Health/ready':
          '{"status":"Healthy","checks":[{"name":"cosmosdb","status":"Healthy"}]}',
        '/Health/live': '{"status":"Alive"}',
      },
    },
    log,
  )
}

/** Stores the file content. Called by WindChill during step 3. */
export async function uploadToStorage(file: File, log: Log) {
  if (BASE_URL) {
    const url = `${BASE_URL.replace(/\/$/, '')}/upload`
    await forwardFile(file, url, log, SERVICE_NAME)
    log('success', `${SERVICE_NAME} stored ${file.name}`)
    return
  }

  log('info', `STORAGE_SERVICE_URL is not set; using mock ${SERVICE_NAME}`)
  await playMockSteps(log, [
    `Connecting to ${SERVICE_NAME}…`,
    'Authenticated',
    `Uploading ${file.name}…`,
    `Uploaded ${file.size} bytes`,
    'Computing checksum…',
    `Stored as object ${mockObjectId(file)}`,
  ])
  await sleep(400)
  log('success', `Mock ${SERVICE_NAME} stored ${file.name}`)
}

function mockObjectId(file: File) {
  return `obj-${file.size.toString(16)}-${file.name.length.toString(16)}`
}
