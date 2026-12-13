import { ref } from 'vue'

export function useCachePath() {
  const canManageCache = ref(false)
  const cachePath = ref('')
  const cachePathCustomized = ref(false)
  const cachePathDialogVisible = ref(false)
  const cachePathInput = ref('')
  const cachePathSaving = ref(false)
  const migrateFiles = ref(true)
  let defaultCachePath = ''

  const clearCacheAccess = () => {
    canManageCache.value = false
    cachePath.value = ''
    defaultCachePath = ''
    cachePathCustomized.value = false
    cachePathInput.value = ''
    cachePathDialogVisible.value = false
  }

  const fetchCachePath = async () => {
    try {
      const response = await fetch('/getHomeDir', { cache: 'no-store' })
      if (response.ok) {
        const result = await response.json()
        if (result.code === 0 && typeof result.data?.uploadsDir === 'string') {
          cachePath.value = result.data.uploadsDir
          cachePathCustomized.value = !!result.data.isCustomized
          defaultCachePath = result.data.defaultDir || ''
          canManageCache.value = true
          return
        }
      }
    } catch {
      // Keep management hidden when access cannot be confirmed.
    }
    clearCacheAccess()
  }

  const openCachePathEditor = () => {
    if (!canManageCache.value) return
    cachePathInput.value = cachePath.value || ''
    migrateFiles.value = true
    cachePathDialogVisible.value = true
  }

  const useDefaultCachePath = () => {
    cachePathInput.value = defaultCachePath || ''
  }

  const confirmChangeCachePath = async ({ onUpdated }) => {
    const input = (cachePathInput.value || '').trim()
    if (!input) {
      return { ok: false, message: 'tools.cachePathInputPlaceholder' }
    }

    cachePathSaving.value = true
    try {
      const response = await fetch('/setCachePath', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: input, migrate: migrateFiles.value })
      })
      if (response.status === 403) clearCacheAccess()
      const result = await response.json()
      if (result.code === 0) {
        cachePathDialogVisible.value = false
        await fetchCachePath()
        onUpdated?.(result)
      }
      return { ok: result.code === 0, message: result.message || 'tools.cachePathInvalid' }
    } catch (error) {
      return { ok: false, message: 'chat.operationFailed' }
    } finally {
      cachePathSaving.value = false
    }
  }

  return {
    canManageCache,
    cachePath,
    cachePathCustomized,
    cachePathDialogVisible,
    cachePathInput,
    cachePathSaving,
    migrateFiles,
    fetchCachePath,
    openCachePathEditor,
    useDefaultCachePath,
    confirmChangeCachePath
  }
}
