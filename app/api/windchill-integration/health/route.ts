import { readBearerToken, streamLog } from '../../../lib/server/stream-log'
import { checkWindchillIntegrationHealth } from '../../../lib/server/windchill-integration-service'

export async function GET(request: Request) {
  const token = readBearerToken(request)
  return streamLog((log) => checkWindchillIntegrationHealth(log, token))
}
