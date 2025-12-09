export const storage = {
  get: <T>(key: string, defaultValue?: T): T | null => {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : defaultValue || null
    } catch {
      return defaultValue || null
    }
  },

  set: <T>(key: string, value: T): void => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.error('Storage set error:', error)
    }
  },

  remove: (key: string): void => {
    try {
      localStorage.removeItem(key)
    } catch (error) {
      console.error('Storage remove error:', error)
    }
  },

  clear: (): void => {
    try {
      localStorage.clear()
    } catch (error) {
      console.error('Storage clear error:', error)
    }
  }
}

// 草稿存储相关
export const DRAFT_KEY = 'post_draft'

export const draftStorage = {
  save: (content: string, images: string[] = []) => {
    storage.set(DRAFT_KEY, { content, images, timestamp: Date.now() })
  },

  load: () => {
    return storage.get<{ content: string; images: string[]; timestamp: number }>(DRAFT_KEY)
  },

  clear: () => {
    storage.remove(DRAFT_KEY)
  }
}