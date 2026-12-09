import { uploadToStorage } from './storage-service'
import { playMockSteps, prefixLog, sleep, type Log } from './stream-log'

/**
 * Step 3: end-to-end upload to WindChill. WindChill handles the document and
 * delegates the file content to the Storage Microservice (external when
 * STORAGE_SERVICE_URL is set).
 */
export async function uploadToWindchill(file: File, log: Log) {
  log(
    'info',
    `Received ${file.name} (${file.size} bytes, ${file.type || 'unknown type'})`,
  )

  await playMockSteps(log, [
    'Connecting to WindChill…',
    'Authenticated',
    `Creating document for ${file.name}…`,
    'Document created',
    'Calling Storage Microservice to store file content…',
  ])

  await uploadToStorage(file, prefixLog(log, '[Storage]'))

  await playMockSteps(log, [
    'Linking stored content to document…',
    'Checking in document…',
  ])
  await sleep(400)
  log('success', `WindChill checked in ${file.name}`)
}
