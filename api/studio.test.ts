import { describe, expect, it } from 'vitest'
import { studioKeys } from './studio'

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
