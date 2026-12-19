let pending: { payload: string; requestId: string } | undefined
export async function submitContactForm(data: { name: string; email: string; subject: string; message: string }) {
  const payload = JSON.stringify(data)
  if (pending?.payload !== payload) pending = { payload, requestId: crypto.randomUUID() }
  const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...data, requestId: pending.requestId }) })
  const result = await response.json()
  if (response.ok && result.success) pending = undefined
  return result as { success: boolean; message: string }
}
