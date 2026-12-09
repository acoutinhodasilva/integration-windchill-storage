import { readUploadedFile, streamLog } from '../../lib/server/stream-log'
import { uploadToWindchill } from '../../lib/server/windchill-service'

export async function POST(request: Request) {
  const file = await readUploadedFile(request)
  if (file instanceof Response) return file

  return streamLog((log) => uploadToWindchill(file, log))
}
