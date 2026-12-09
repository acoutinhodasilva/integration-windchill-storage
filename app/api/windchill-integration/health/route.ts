import { streamLog } from '../../../lib/server/stream-log'
import { checkWindchillIntegrationHealth } from '../../../lib/server/windchill-integration-service'

export async function GET() {
  return streamLog(checkWindchillIntegrationHealth)
}
