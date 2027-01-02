import { describe, expect, it } from 'vitest'
import type { Project } from '../data'
import { LEGACY_STORAGE_KEY, STORAGE_KEY, loadProjectLibrary, saveProjectLibrary } from '../projectStorage'

const project: Project = {
  id: 'p1',
  title: 'The Last Signal',
  prompt: 'A lighthouse keeper hears a voice.',
  style: 'Cinematic',
  ratio: '16:9',
  duration: 24,
  createdAt: '2026-10-29T07:00:00.000Z',
  scenes: [{ id: 1, title: 'Opening', shot: 'A lighthouse at dusk.', duration: 24, image: 'a.webp' }],
}

function memoryStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value) },
  }
}

describe('loadProjectLibrary', () => {
  it('loads and validates current project data', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: JSON.stringify([project]) })
    expect(loadProjectLibrary(storage)).toEqual({ projects: [project], warning: null })
  })

  it('reads the legacy key when the current key is absent', () => {
    const storage = memoryStorage({ [LEGACY_STORAGE_KEY]: JSON.stringify([project]) })
    expect(loadProjectLibrary(storage).projects).toEqual([project])
  })

  it('filters malformed records and reports that some drafts were hidden', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: JSON.stringify([project, { id: 'broken' }]) })
    expect(loadProjectLibrary(storage)).toEqual({
      projects: [project],
      warning: '1 damaged or unsupported draft(s) were hidden. Your stored browser data has not been changed.',
    })
  })

  it('does not throw for invalid JSON or a non-array value', () => {
    expect(loadProjectLibrary(memoryStorage({ [STORAGE_KEY]: '{' })).warning).toContain('unreadable')
    expect(loadProjectLibrary(memoryStorage({ [STORAGE_KEY]: '{}' })).warning).toContain('could not be read')
  })

  it('reports storage access failures', () => {
    const brokenStorage = {
      getItem: () => { throw new Error('blocked') },
      setItem: () => { throw new Error('blocked') },
    }
    expect(loadProjectLibrary(brokenStorage).warning).toContain('could not access saved drafts')
  })
})

describe('saveProjectLibrary', () => {
  it('writes the current library key', () => {
    const storage = memoryStorage()
    expect(saveProjectLibrary([project], storage)).toBe(true)
    expect(storage.getItem(STORAGE_KEY)).toBe(JSON.stringify([project]))
  })

  it('returns false when browser storage is unavailable or full', () => {
    const brokenStorage = {
      getItem: () => null,
      setItem: () => { throw new Error('quota exceeded') },
    }
    expect(saveProjectLibrary([project], brokenStorage)).toBe(false)
  })
})
