import { playMockSteps, relayRequest, sleep, type Log } from './stream-log'

type HealthCheckOptions = {
  serviceName: string
  /** Base URL of the service; each path in `paths` is appended to it. */
  baseUrl: string | undefined
  envVarName: string
  /** Health endpoint paths to call in order. Defaults to `['/health']`. */
  paths?: string[]
  /** Optional bearer token sent as `Authorization: Bearer <token>`. */
  bearerToken?: string
  /** Mock response body per path; falls back to a generic `{"status":"UP"}`. */
  mockBodies?: Record<string, string>
}

const DEFAULT_PATHS = ['/health']

/** Calls the service's health endpoints (or mocks) and logs each response. */
export async function healthCheck(
  {
    serviceName,
    baseUrl,
    envVarName,
    paths = DEFAULT_PATHS,
    bearerToken,
    mockBodies = {},
  }: HealthCheckOptions,
  log: Log,
) {
  if (baseUrl) {
    const root = baseUrl.replace(/\/$/, '')
    const headers = bearerHeaders(bearerToken)
    if (bearerToken) log('info', 'Sending Authorization: Bearer <token>')
    for (const path of paths) {
      await relayRequest(
        `${root}${path}`,
        { method: 'GET', headers },
        log,
        serviceName,
      )
    }
    log('success', `${serviceName} is healthy`)
    return
  }

  log('info', `${envVarName} is not set; using mock ${serviceName}`)
  for (const path of paths) {
    const body =
      mockBodies[path] ??
      `{"status":"UP","service":"${slug(serviceName)}","version":"0.1.0"}`
    await playMockSteps(log, [
      `GET http://mock.local/${slug(serviceName)}${path}`,
      `${serviceName} responded 200 OK in 12 ms`,
      'Header content-type: application/json',
      `Body: ${body}`,
    ])
  }
  await sleep(400)
  log('success', `Mock ${serviceName} is healthy`)
}

/** Builds the `Authorization` header when a token is provided. */
export function bearerHeaders(token?: string): HeadersInit | undefined {
  return token ? { Authorization: `Bearer ${token}` } : undefined
}

function slug(name: string) {
  return name.toLowerCase().replace(/\s+/g, '-')
}
