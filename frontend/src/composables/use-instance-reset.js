import { ROOM_PINS_PREFIX } from '../utils/room-storage-keys'

const RESET_KEY = 'chattransfer_reset_id'
const CHAT_KEYS = new Set([
  'im_chat_record',
  'im_chat_pin',
  'im_chat_top',
  'im_chat_send_history'
])

export function syncResetId(storage, resetId) {
  if (typeof resetId !== 'string' || !resetId) return false
  const previous = storage.getItem(RESET_KEY)
  if (previous === resetId) return false

  const changed = resetId !== 'initial' || previous !== null
  if (changed) {
    for (let index = storage.length - 1; index >= 0; index--) {
      const key = storage.key(index)
      if (CHAT_KEYS.has(key) || key?.startsWith('im_chat_record:') || key?.startsWith(ROOM_PINS_PREFIX)) {
        storage.removeItem(key)
      }
    }
  }
  storage.setItem(RESET_KEY, resetId)
  return changed
}

export async function checkInstanceReset() {
  try {
    const response = await fetch('/api/instance-reset-id', {
      cache: 'no-store',
      signal: AbortSignal.timeout?.(3000)
    })
    if (!response.ok) return false
    const { resetId } = await response.json()
    if (!syncResetId(localStorage, resetId)) return false

    const url = new URL(window.location.href)
    if (url.pathname === '/chat' || url.pathname === '/login') {
      for (const key of ['roomId', 'code', 'roomName']) url.searchParams.delete(key)
      url.searchParams.set('receiver', 'group_chat')
      window.location.replace(url)
    } else {
      window.location.reload()
    }
    return true
  } catch {
    // Older servers do not expose the reset endpoint.
    return false
  }
}
