import { describe, expect, it } from 'vitest'
import { clientIp, createLimiter, studioKeys, upstreamPath, validateProxyBody } from './studio'

describe('studioKeys', () => {
  it('uses only the deployment-managed key', () => {
    expect(studioKeys({ STUDIO_API_KEY: '  deployment-secret  ' })).toEqual(['deployment-secret'])
  })

  it('fails closed when the deployment key is missing', () => {
    expect(studioKeys({})).toEqual([])
  })

  it('fails closed when the deployment key is blank', () => {
    expect(studioKeys({ STUDIO_API_KEY: '   ' })).toEqual([])
  })
})

describe('validateProxyBody', () => {
  it('rejects missing and unsupported actions', () => {
    expect(validateProxyBody(null)).toEqual({ error: 'Send a JSON body with an action.' })
    expect(validateProxyBody({ action: 'admin' })).toMatchObject({ error: expect.stringContaining('Unsupported action') })
  })

  it('validates image prompts and clamps dimensions to supported bounds', () => {
    expect(validateProxyBody({ action: 'image', prompt: '  ' })).toMatchObject({ error: expect.stringContaining('at least 3') })
    expect(validateProxyBody({ action: 'image', prompt: 'A quiet village', width: 9000, height: 20 })).toEqual({
      action: 'image',
      payload: { prompt: 'A quiet village', width: 1536, height: 256 },
    })
  })

  it('rejects oversized image prompts', () => {
    expect(validateProxyBody({ action: 'image', prompt: 'x'.repeat(1201) })).toMatchObject({
      error: expect.stringContaining('under 1200'),
    })
  })

  it('requires HTTPS for image-to-video source assets', () => {
    expect(validateProxyBody({ action: 'animate', image_url: 'http://example.com/a.jpg' })).toMatchObject({
      error: expect.stringContaining('https image_url'),
    })
    expect(validateProxyBody({ action: 'animate', image_url: 'https://example.com/a.jpg' })).toMatchObject({
      action: 'animate',
    })
  })

  it('requires a valid draft before film creation', () => {
    expect(validateProxyBody({ action: 'movie-create', draft_id: 'invalid', scenes: [{}] })).toMatchObject({
      error: expect.stringContaining('draft_id'),
    })
    expect(validateProxyBody({
      action: 'movie-create',
      draft_id: 'drf_12345678',
      scenes: [{ visualPrompt: 'Wide establishing shot', narrationText: 'The journey begins', duration: 5 }],
      quality: 'ultra',
    })).toMatchObject({ error: expect.stringContaining('Unsupported quality') })
  })

  it('requires at least one approved scene for film creation', () => {
    expect(validateProxyBody({ action: 'movie-create', draft_id: 'drf_12345678', scenes: [] })).toMatchObject({
      error: expect.stringContaining('shot list you approved'),
    })
  })

  it('rejects malformed movie and series identifiers', () => {
    expect(validateProxyBody({ action: 'movie-status', movie_id: '../other-user' })).toMatchObject({
      error: expect.stringContaining('movie_id'),
    })
    expect(validateProxyBody({ action: 'series-update', series_id: 'bad', name: 'Series', bible: '' })).toMatchObject({
      error: expect.stringContaining('series_id'),
    })
  })

  it('accepts a series suggestion prompt at the limit and rejects one over it', () => {
    expect(validateProxyBody({ action: 'series-suggestions', prompt: 'x'.repeat(2000) })).toMatchObject({
      action: 'series-suggestions',
    })
    expect(validateProxyBody({ action: 'series-suggestions', prompt: 'x'.repeat(2001) })).toMatchObject({
      error: expect.stringContaining('under 2000'),
    })
  })

  it('limits series names and content lengths', () => {
    expect(validateProxyBody({ action: 'series-create', name: 'x', bible: '' })).toMatchObject({
      error: expect.stringContaining('name'),
    })
    expect(validateProxyBody({ action: 'series-suggestions', bible: 'x'.repeat(2001) })).toMatchObject({
      error: expect.stringContaining('under 2000'),
    })
  })
})

describe('upstreamPath', () => {
  it('uses the backend re-shoot route spelling', () => {
    expect(upstreamPath('movie-reshoot', { movie_id: 'mov_12345678', scene: 2 })).toBe('/v1/movie/mov_12345678/re-shoot')
  })

  it('maps movie listing and usage to fixed endpoints', () => {
    expect(upstreamPath('movie-list', {})).toBe('/v1/movie/list')
    expect(upstreamPath('usage', {})).toBe('/v1/usage')
  })
})

describe('createLimiter', () => {
  it('allows up to the configured limit and blocks the next request in the window', () => {
    let now = 1_000
    const limiter = createLimiter(2, 60_000, () => now)
    expect(limiter.isLimited('client-a')).toBe(false)
    expect(limiter.isLimited('client-a')).toBe(false)
    expect(limiter.isLimited('client-a')).toBe(true)
    now += 60_001
    expect(limiter.isLimited('client-a')).toBe(false)
  })

  it('keeps separate client buckets independent', () => {
    const limiter = createLimiter(1, 60_000, () => 1_000)
    expect(limiter.isLimited('client-a')).toBe(false)
    expect(limiter.isLimited('client-b')).toBe(false)
    expect(limiter.isLimited('client-a')).toBe(true)
  })
})

describe('clientIp', () => {
  it('uses the first forwarded address when present', () => {
    expect(clientIp({ 'x-forwarded-for': '203.0.113.10, 10.0.0.1' })).toBe('203.0.113.10')
  })

  it('falls back to the real IP header and then unknown', () => {
    expect(clientIp({ 'x-real-ip': '203.0.113.11' })).toBe('203.0.113.11')
    expect(clientIp({})).toBe('unknown')
  })
})
