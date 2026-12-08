import { ref, watch } from 'vue'

import { ROOM_PINS_PREFIX } from '../utils/room-storage-keys'

export const PUBLIC_ROOM_ID = 'group_chat'

const isNormalRoomId = id => typeof id === 'string' && id.length > 0 && id !== PUBLIC_ROOM_ID

function compareRecentRooms(left, right) {
  for (const field of ['lastMessageAt', 'lastMessageSeq', 'createdAt']) {
    const difference = (Number(right[field]) || 0) - (Number(left[field]) || 0)
    if (difference) return difference
  }
  return String(left.id).localeCompare(String(right.id))
}

export function sortSidebarRooms(rooms, pinnedIds) {
  const rank = new Map(pinnedIds.map((id, index) => [id, index]))
  const getRank = id => id === PUBLIC_ROOM_ID ? -1 : rank.get(id) ?? pinnedIds.length

  return [...rooms].sort((left, right) => (
    getRank(left.id) - getRank(right.id) || compareRecentRooms(left, right)
  ))
}

export function useRoomPins(userId, storage = globalThis.localStorage) {
  const pinnedIds = ref([])
  const keyFor = user => ROOM_PINS_PREFIX + user

  watch(userId, user => {
    pinnedIds.value = []
    if (!user) return
    try {
      const saved = JSON.parse(storage?.getItem(keyFor(user)) || '[]')
      if (Array.isArray(saved)) pinnedIds.value = [...new Set(saved.filter(isNormalRoomId))]
    } catch {
      // Unavailable or invalid browser storage starts with an empty list.
    }
  }, { immediate: true, flush: 'sync' })

  function save(next) {
    if (!userId.value || (next.length === pinnedIds.value.length &&
      next.every((id, index) => id === pinnedIds.value[index]))) return

    pinnedIds.value = next
    try {
      if (next.length) storage?.setItem(keyFor(userId.value), JSON.stringify(next))
      else storage?.removeItem(keyFor(userId.value))
    } catch {
      // Keep the preference for this page when persistence is unavailable.
    }
  }

  function toggleRoomPin(id) {
    if (!isNormalRoomId(id)) return
    const rest = pinnedIds.value.filter(pinned => pinned !== id)
    save(rest.length === pinnedIds.value.length ? [id, ...rest] : rest)
  }

  function removeRoomPin(id) {
    save(pinnedIds.value.filter(pinned => pinned !== id))
  }

  function pruneRoomPins(availableIds) {
    save(pinnedIds.value.filter(pinned => availableIds.has(pinned)))
  }

  return { pinnedIds, toggleRoomPin, removeRoomPin, pruneRoomPins }
}
