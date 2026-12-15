import { healthCheck } from './health-check'
import type { Log } from './stream-log'

const SERVICE_NAME = 'WindChill Integration Service'
const BASE_URL = process.env.WINDCHILL_INTEGRATION_URL
/** Fallback bearer token used when the request does not provide one. */
const DEFAULT_BEARER_TOKEN = process.env.WINDCHILL_INTEGRATION_TOKEN || undefined

/** Health endpoint exposed by the WindChill Integration Service. */
const HEALTH_PATHS = ['/api/health']

/**
 * Step 1: health check of the WindChill Integration Service.
 * `bearerToken` (typed in the UI) takes precedence over the env var.
 */
export function checkWindchillIntegrationHealth(log: Log, bearerToken?: string) {
  return healthCheck(
    {
      serviceName: SERVICE_NAME,
      baseUrl: BASE_URL,
      envVarName: 'WINDCHILL_INTEGRATION_URL',
      paths: HEALTH_PATHS,
      bearerToken: bearerToken || DEFAULT_BEARER_TOKEN,
    },
    log,
  )
}
