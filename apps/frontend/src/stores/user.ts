import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { nanoid } from 'nanoid'
import type { UserProfile } from '@sumidoc/shared'
import { getRandomColor, safeColor } from '@/utils/colors'

const STORAGE_KEY = 'sumidoc-user'
const NAME_MAX_LENGTH = 24

function loadFromStorage(): UserProfile {
  const fallback: UserProfile = { id: nanoid(), name: '', color: getRandomColor() }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<UserProfile>
    return {
      id: typeof parsed.id === 'string' && parsed.id ? parsed.id : nanoid(),
      name: typeof parsed.name === 'string' ? parsed.name.slice(0, NAME_MAX_LENGTH) : '',
      color: safeColor(parsed.color, getRandomColor()),
    }
  } catch {
    return fallback
  }
}

export const useUserStore = defineStore('user', () => {
  const profile = ref<UserProfile>(loadFromStorage())

  const hasProfile = computed(() => profile.value.name.trim().length > 0)

  function setProfile(name: string, color: string) {
    profile.value = {
      ...profile.value,
      name: name.slice(0, NAME_MAX_LENGTH),
      color: safeColor(color, profile.value.color),
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile.value))
  }

  function initIfNeeded() {
    if (!profile.value.id) {
      profile.value.id = nanoid()
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile.value))
    }
  }

  initIfNeeded()

  return { profile, hasProfile, setProfile }
})
