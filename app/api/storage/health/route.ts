import { streamLog } from '../../../lib/server/stream-log'
import { checkStorageHealth } from '../../../lib/server/storage-service'

export async function GET() {
  return streamLog(checkStorageHealth)
}
