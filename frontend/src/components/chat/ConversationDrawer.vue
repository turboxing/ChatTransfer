<template>
  <el-drawer
    :model-value="modelValue"
    :title="t('rooms.title')"
    direction="ltr"
    size="min(360px, 92vw)"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div class="room-actions">
      <el-button type="primary" :icon="Plus" @click="emit('create')">
        {{ t('rooms.create') }}
      </el-button>
      <el-button :icon="Key" @click="emit('join')">
        {{ t('rooms.join') }}
      </el-button>
    </div>

    <div v-loading="loading" class="room-list">
      <el-empty v-if="!loading && rooms.length === 0" :description="t('rooms.empty')" />
      <div
        v-for="room in rooms"
        :key="room.id"
        class="room-item"
        :class="{
          active: room.id === activeRoomId,
          public: room.id === 'group_chat',
          pinned: pinnedRoomIds.has(room.id)
        }"
      >
        <button type="button" class="room-select" @click="emit('select', room)">
          <div class="room-main">
            <div class="room-name">
              <span v-if="room.id === 'group_chat'" class="public-badge">
                <el-icon><OfficeBuilding /></el-icon>
                {{ t('rooms.publicBadge') }}
              </span>
              <span class="room-name-text">
                {{ room.id === 'group_chat' ? t('rooms.default') : room.name }}
              </span>
              <img v-if="pinnedRoomIds.has(room.id)" class="room-pin" src="/pin.svg"
                :alt="t('rooms.pinned')" :title="t('rooms.pinned')" />
            </div>
            <div class="room-preview">
              {{ getRoomPreview(room) }}
            </div>
            <div v-if="getExpiryText(room)" class="room-expiry">
              {{ getExpiryText(room) }}
            </div>
          </div>
          <div class="room-meta">
            <span class="online-count">{{ t('chat.onlineCount', { count: room.onlineCount || 0 }) }}</span>
            <span v-if="isOwner(room)" class="owner-tag">{{ t('rooms.owner') }}</span>
            <span v-if="room.id === activeRoomId" class="current-tag">{{ t('rooms.current') }}</span>
          </div>
        </button>
        <el-dropdown
          v-if="hasRoomActions(room)"
          trigger="click"
          placement="bottom-end"
          @command="handleCommand($event, room)"
        >
          <el-button class="room-more" text circle size="small" :aria-label="t('rooms.actions')" @click.stop>
            <el-icon><MoreFilled /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="toggle-pin">
                <img class="room-menu-pin" src="/pin.svg" alt="" />
                {{ t(pinnedRoomIds.has(room.id) ? 'rooms.unpin' : 'rooms.pin') }}
              </el-dropdown-item>
              <el-dropdown-item v-if="isOwner(room)" command="rename" :icon="EditPen">
                {{ t('rooms.rename') }}
              </el-dropdown-item>
              <el-dropdown-item v-if="isOwner(room)" command="retention" :icon="Timer">
                {{ t('rooms.autoCleanup') }}
              </el-dropdown-item>
              <el-dropdown-item command="leave" :icon="SwitchButton">
                {{ t('rooms.leave') }}
              </el-dropdown-item>
              <el-dropdown-item
                v-if="isOwner(room)"
                command="dissolve"
                :icon="Delete"
                divided
                class="danger-item"
              >
                {{ t('rooms.dissolve') }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>
  </el-drawer>
</template>

<script setup>
import {
  Delete,
  EditPen,
  Key,
  MoreFilled,
  OfficeBuilding,
  Plus,
  SwitchButton,
  Timer
} from '@element-plus/icons-vue'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  rooms: { type: Array, default: () => [] },
  pinnedRoomIds: { type: Set, default: () => new Set() },
  activeRoomId: { type: String, required: true },
  currentUser: { type: String, default: '' },
  loading: { type: Boolean, default: false },
  publicRoomRetentionDays: { type: Number, default: 7 }
})

const emit = defineEmits([
  'update:modelValue',
  'select',
  'create',
  'join',
  'toggle-pin',
  'rename',
  'retention',
  'leave',
  'dissolve'
])
const { t } = useI18n()

const isOwner = (room) => (
  room?.id !== 'group_chat' &&
  (room?.role === 'owner' || (!!props.currentUser && room?.ownerId === props.currentUser))
)

const hasRoomActions = (room) => room?.id !== 'group_chat'

const handleCommand = (command, room) => {
  if (command === 'toggle-pin') emit('toggle-pin', room.id)
  if (command === 'rename') emit('rename', room)
  if (command === 'retention') emit('retention', room)
  if (command === 'leave') emit('leave', room)
  if (command === 'dissolve') emit('dissolve', room)
}

const getRoomPreview = (room) => {
  const message = room.lastMessage
  if (!message) return t('rooms.noMessages')
  if (message.msgType === 'IMAGE') return t('chat.imageTag')
  if (message.msgType === 'FILE') return t('chat.fileTag')
  return message.content || t('rooms.noMessages')
}

const getExpiryText = (room) => {
  if (!room) return ''
  if (room.id === 'group_chat') {
    const days = Number(props.publicRoomRetentionDays)
    if (days === 0) return t('rooms.publicMessagesRetentionOff')
    if (Number.isFinite(days) && days > 0) {
      return t('rooms.publicMessagesRetention', { days })
    }
    return ''
  }
  if (Number(room.effectiveRetentionDays) === 0 || Number(room.idleRetentionDays) === 0) {
    return t('rooms.retentionPermanentShort')
  }
  if (!room?.expiresAt) return ''

  const remainingMs = Number(room.expiresAt) - Date.now()
  if (remainingMs <= 0) return t('rooms.cleanupPending')
  const days = Math.max(1, Math.ceil(remainingMs / (24 * 60 * 60 * 1000)))
  return t('rooms.autoDeleteIn', { days })
}
</script>

<style scoped>
.room-actions {
  display: flex;
  gap: 8px;
  margin-bottom: 14px;
}

.room-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.room-item {
  --room-border: #ebeef5;
  --room-accent: var(--room-border);
  --room-background: #ffffff;
  --room-hover: #f8fafc;
  box-sizing: border-box;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  padding: 4px;
  border: 1px solid var(--room-border);
  border-inline-start: 3px solid var(--room-accent);
  border-radius: 8px;
  background: var(--room-background);
  color: #303133;
  text-align: start;
  transition: background-color 0.2s, border-color 0.2s;
}

.room-item.public {
  --room-border: #99bfe6;
  --room-accent: #276eaf;
  --room-background: #daebfc;
  --room-hover: #cee4fb;
  margin-block-end: 6px;
}

.room-item.pinned {
  --room-border: #cce6dc;
  --room-accent: #2b8a70;
  --room-background: #f0faf6;
  --room-hover: #e7f6ee;
}

@media (hover: hover) and (pointer: fine) {
  .room-item:hover {
    background: var(--room-hover);
  }
}

.room-item.active {
  border-color: var(--el-color-primary);
  border-inline-start-color: var(--room-accent);
  box-shadow: inset 0 0 0 1px var(--el-color-primary);
}

.room-main {
  min-width: 0;
}

.room-select {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px;
  border: 0;
  background: transparent;
  color: inherit;
  text-align: start;
  cursor: pointer;
  -webkit-appearance: none;
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}

.room-name {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.room-pin {
  flex: none;
  width: 14px;
  height: 14px;
}

.room-menu-pin {
  flex: none;
  width: 14px;
  height: 14px;
  margin-inline-end: 5px;
}

.room-name-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.public-badge {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  flex: none;
  padding: 1px 6px;
  border: 1px solid #b3d8ff;
  border-radius: 999px;
  background: #dceeff;
  color: #1763a6;
  font-size: 10px;
  font-weight: 500;
}

.room-item.public .room-name {
  font-weight: 650;
  color: #194e78;
}

.public-badge .el-icon {
  font-size: 11px;
}

.room-preview {
  margin-top: 4px;
  color: #909399;
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 180px;
}

.room-expiry {
  margin-top: 2px;
  color: #b88230;
  font-size: 11px;
}

.room-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  flex: none;
}

.room-more {
  flex: none;
  color: #909399;
}

.online-count {
  color: #909399;
  font-size: 12px;
}

.owner-tag {
  color: #e6a23c;
  font-size: 11px;
}

.current-tag {
  padding: 1px 5px;
  border-radius: 4px;
  background: #ddebff;
  color: #185d9b;
  font-size: 11px;
}

:global(.danger-item) {
  color: #f56c6c;
}
</style>
