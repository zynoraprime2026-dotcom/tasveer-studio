import type { Project, Scene } from './data'

export const STORAGE_KEY = 'tasveer-projects-v1'
export const LEGACY_STORAGE_KEY = 'realmotion-projects-v1'

type StoragePort = Pick<Storage, 'getItem' | 'setItem'>

export type ProjectLibraryLoad = {
  projects: Project[]
  warning: string | null
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isScene(value: unknown): value is Scene {
  if (!isRecord(value)) return false
  return (
    typeof value.id === 'number' &&
    Number.isFinite(value.id) &&
    typeof value.title === 'string' &&
    typeof value.shot === 'string' &&
    typeof value.duration === 'number' &&
    Number.isFinite(value.duration) &&
    value.duration > 0 &&
    typeof value.image === 'string' &&
    (value.video === undefined || typeof value.video === 'string') &&
    (value.narration === undefined || typeof value.narration === 'string')
  )
}

function isProject(value: unknown): value is Project {
  if (!isRecord(value)) return false
  return (
    typeof value.id === 'string' &&
    value.id.trim().length > 0 &&
    typeof value.title === 'string' &&
    typeof value.prompt === 'string' &&
    typeof value.style === 'string' &&
    typeof value.ratio === 'string' &&
    typeof value.duration === 'number' &&
    Number.isFinite(value.duration) &&
    value.duration > 0 &&
    typeof value.createdAt === 'string' &&
    Number.isFinite(Date.parse(value.createdAt)) &&
    Array.isArray(value.scenes) &&
    value.scenes.every(isScene)
  )
}

/** Reads and validates browser-local projects without allowing malformed data to break the UI. */
export function loadProjectLibrary(storage?: StoragePort): ProjectLibraryLoad {
  try {
    const store = storage ?? window.localStorage
    const current = store.getItem(STORAGE_KEY)
    const stored = current ?? store.getItem(LEGACY_STORAGE_KEY)
    if (!stored) return { projects: [], warning: null }

    let parsed: unknown
    try {
      parsed = JSON.parse(stored)
    } catch {
      return { projects: [], warning: 'Saved draft data is unreadable. Your existing browser data has not been changed.' }
    }
    if (!Array.isArray(parsed)) {
      return { projects: [], warning: 'Saved draft data could not be read. Your existing browser data has not been changed.' }
    }

    const projects = parsed.filter(isProject)
    const invalidCount = parsed.length - projects.length
    return {
      projects,
      warning: invalidCount > 0
        ? `${invalidCount} damaged or unsupported draft(s) were hidden. Your stored browser data has not been changed.`
        : null,
    }
  } catch {
    return {
      projects: [],
      warning: 'Tasveer could not access saved drafts in this browser. Check browser storage permissions; drafts may not be saved.',
    }
  }
}

/** Returns false rather than crashing the app when storage is blocked or full. */
export function saveProjectLibrary(projects: Project[], storage?: StoragePort): boolean {
  try {
    const store = storage ?? window.localStorage
    store.setItem(STORAGE_KEY, JSON.stringify(projects))
    return true
  } catch {
    return false
  }
}
