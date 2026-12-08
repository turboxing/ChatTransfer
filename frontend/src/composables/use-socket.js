import { onUnmounted, ref } from 'vue';
import io from 'socket.io-client';
import { checkInstanceReset } from './use-instance-reset';

export function useSocket({
  currentUser,
  targetUser,
  myNickname,
  activeRoomId = null,
  pendingRoomCode = null,
  onConnect,
  onUserList,
  onGroupName,
  onMessage,
  onHistoryCleared,
  onPresenceChanged,
  onRoomUpdated,
  onRoomDeleted,
  onRoomOwnerChanged,
  onRoomError
}) {
  const socket = ref(null);
  const isConnected = ref(false);

  const connect = () => {
    socket.value = io('/', {
      path: '/socket.io',
      transports: ['polling', 'websocket'],
      forceNew: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      timeout: 20000
    });

    socket.value.on('connect_error', () => {
      isConnected.value = false;
      if (!socket.value.connected) {
        socket.value.connect();
      }
    });

    socket.value.on('connect', async () => {
      const connectionId = socket.value.id;
      if (await checkInstanceReset()) return;
      if (!socket.value?.connected || socket.value.id !== connectionId) return;
      isConnected.value = true;
      socket.value.emit('login', { uid: currentUser.value });

      const result = await new Promise((resolve) => {
        socket.value.emit('room_online', {
          roomId: activeRoomId?.value || targetUser.value || 'group_chat',
          code: pendingRoomCode?.value || null,
          nickname: myNickname.value,
          username: currentUser.value
        }, resolve)
      })

      if (result.code !== 0) {
        onRoomError?.(result)
        return
      }

      if (pendingRoomCode) pendingRoomCode.value = null
      onConnect?.(result.data?.room);
    });

    socket.value.on('disconnect', () => {
      isConnected.value = false;
    });

    socket.value.on('user_list_updated', (data) => onUserList?.(data.users || [], data.roomId));
    socket.value.on('group_name_updated', (data) => onGroupName?.(data.groupName || ''));
    socket.value.on('room_updated', (data) => onRoomUpdated?.(data.room));
    socket.value.on('room_deleted', (data) => onRoomDeleted?.(data));
    socket.value.on('room_owner_changed', (data) => onRoomOwnerChanged?.(data));
    socket.value.on('reply_private_chat', onMessage);
    socket.value.on('reply_group_chat', onMessage);
    socket.value.on('reply_room_chat', onMessage);
    socket.value.on('update_msg', onMessage);
    socket.value.on('history_cleared', (data) => onHistoryCleared?.(data));
    socket.value.on('presence_changed', (data) => onPresenceChanged?.(data));
  };

  const emitWithAck = (eventName, payload) => new Promise((resolve) => {
    if (!socket.value || !socket.value.connected) {
      resolve({ code: -1, message: 'Socket not connected' });
      return;
    }

    socket.value.emit(eventName, payload, resolve);
  });

  const requestHistory = (payload) => emitWithAck('history_query', payload);
  const createRoom = (payload) => emitWithAck('room_create', payload);
  const joinRoomByCode = (payload) => emitWithAck('room_join_by_code', payload);
  const listRooms = () => emitWithAck('room_list', {});
  const updateRoomName = (payload) => emitWithAck('room_update_name', payload);
  const updateRoomRetention = (payload) => emitWithAck('room_update_retention', payload);
  const regenerateRoomCode = (payload) => emitWithAck('room_regenerate_code', payload);
  const leaveRoom = (payload) => emitWithAck('room_leave', payload);
  const dissolveRoom = (payload) => emitWithAck('room_dissolve', payload);
  const joinRoom = async (payload) => {
    const result = await emitWithAck('room_online', payload);
    if (result.code === 0) {
      if (pendingRoomCode) pendingRoomCode.value = null
      if (activeRoomId) activeRoomId.value = payload.roomId;
    }

    return result;
  };
  const queryAttachments = (payload) => emitWithAck('attachment_query', payload);
  const requestBatchDownload = (payload) => emitWithAck('attachment_download', payload);
  const requestAttachmentPreview = (payload) => new Promise((resolve) => {
    if (!socket.value?.connected) return resolve({ code: -1 });
    socket.value.timeout(10000).emit('attachment_preview', payload, (error, result) => {
      resolve(error ? { code: -1 } : result);
    });
  });

  const clearServerHistory = (payload) => emitWithAck('history_clear', payload);
  const clearPublicRoomHistory = (payload = {}) => emitWithAck('public_room_admin_clear', payload);

  onUnmounted(() => socket.value?.disconnect());

  return {
    socket,
    isConnected,
    connect,
    createRoom,
    joinRoom,
    joinRoomByCode,
    listRooms,
    updateRoomName,
    updateRoomRetention,
    regenerateRoomCode,
    leaveRoom,
    dissolveRoom,
    requestHistory,
    queryAttachments,
    requestBatchDownload,
    requestAttachmentPreview,
    clearServerHistory,
    clearPublicRoomHistory
  };
}
