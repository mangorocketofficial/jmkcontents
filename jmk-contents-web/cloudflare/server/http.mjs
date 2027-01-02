export class InputError extends Error {}
export const sameOrigin = request => request.headers.get('Origin') === new URL(request.url).origin
export async function readText(request, limit) {
  if (Number(request.headers.get('Content-Length')) > limit) throw new InputError()
  const reader = request.body?.getReader()
  if (!reader) throw new InputError()
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let text = '', length = 0
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) return text + decoder.decode()
      length += value.length
      if (length > limit) { await reader.cancel(); throw new InputError() }
      text += decoder.decode(value, { stream: true })
    }
  } finally { reader.releaseLock() }
}
export function textField(value, min, max) {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max) throw new InputError()
  return value.trim()
}
