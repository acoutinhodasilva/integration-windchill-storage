import { healthCheck } from './health-check'
import type { Log } from './stream-log'

const SERVICE_NAME = 'WindChill Integration Service'
const BASE_URL = process.env.WINDCHILL_INTEGRATION_URL

/** Health endpoint exposed by the WindChill Integration Service. */
const HEALTH_PATHS = ['/api/health']

/** Step 1: health check of the WindChill Integration Service. */
export function checkWindchillIntegrationHealth(log: Log) {
  return healthCheck(
    {
      serviceName: SERVICE_NAME,
      baseUrl: BASE_URL,
      envVarName: 'WINDCHILL_INTEGRATION_URL',
      paths: HEALTH_PATHS,
    },
    log,
  )
}
