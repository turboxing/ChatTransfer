import { describe, expect, it } from 'vitest'
import { effectScope, ref } from 'vue'
import { sortSidebarRooms, useRoomPins } from '../frontend/src/composables/use-room-pins'

const ids = rooms => rooms.map(room => room.id)

describe('sidebar room pins', () => {
  it('keeps the hub first and pinned order stable while using current activity on unpin', () => {
    const rooms = [
      { id: 'a', lastMessageAt: 40 },
      { id: 'newer', lastMessageAt: 50 },
      { id: 'group_chat', lastMessageAt: 0 },
      { id: 'b', lastMessageAt: 10 }
    ]
    expect(ids(sortSidebarRooms(rooms, ['b', 'a']))).toEqual(['group_chat', 'b', 'a', 'newer'])
    rooms[0].lastMessageAt = 60
    expect(ids(sortSidebarRooms(rooms, ['b', 'a']))).toEqual(['group_chat', 'b', 'a', 'newer'])
    expect(ids(sortSidebarRooms(rooms, ['b']))).toEqual(['group_chat', 'b', 'a', 'newer'])
    expect(ids(rooms)).toEqual(['a', 'newer', 'group_chat', 'b'])
  })

  it('keeps the recent-message tiebreakers for unpinned rooms', () => {
    const rooms = [
      { id: 'b', lastMessageAt: 1, lastMessageSeq: 2, createdAt: 10 },
      { id: 'c', lastMessageAt: 1, lastMessageSeq: 1, createdAt: 20 },
      { id: 'z', lastMessageAt: 1, lastMessageSeq: 2, createdAt: 30 },
      { id: 'a', lastMessageAt: 1, lastMessageSeq: 2, createdAt: 10 }
    ]
    expect(ids(sortSidebarRooms(rooms, []))).toEqual(['z', 'a', 'b', 'c'])
  })

  it('isolates users, restores saved pin order, and removes departures and missing rooms', () => {
    const entries = new Map()
    const storage = {
      getItem: key => entries.get(key),
      setItem: (key, value) => entries.set(key, value),
      removeItem: key => entries.delete(key)
    }
    const scope = effectScope()
    try {
      const userId = ref('alice')
      const pins = scope.run(() => useRoomPins(userId, storage))
      pins.toggleRoomPin('group_chat')
      pins.toggleRoomPin('a')
      pins.toggleRoomPin('b')
      pins.toggleRoomPin('gone')
      expect(pins.pinnedIds.value).toEqual(['gone', 'b', 'a'])

      userId.value = 'bob'
      expect(pins.pinnedIds.value).toEqual([])
      pins.toggleRoomPin('a')
      userId.value = 'alice'
      const reloaded = scope.run(() => useRoomPins(userId, storage))
      expect(reloaded.pinnedIds.value).toEqual(['gone', 'b', 'a'])
      reloaded.pruneRoomPins(new Set(['group_chat', 'b', 'a']))
      reloaded.removeRoomPin('b')
      expect(reloaded.pinnedIds.value).toEqual(['a'])
      reloaded.toggleRoomPin('a')
      const empty = scope.run(() => useRoomPins(userId, storage))
      expect(empty.pinnedIds.value).toEqual([])
      userId.value = 'bob'
      expect(empty.pinnedIds.value).toEqual(['a'])
    } finally {
      scope.stop()
    }
  })
})
