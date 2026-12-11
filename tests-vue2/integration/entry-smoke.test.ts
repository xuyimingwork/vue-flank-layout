import { describe, expect, it } from 'vitest'

describe('vue-flank-layout entry', () => {
  it('should import FlankLayout from the published entry under Vue 2.7', async () => {
    const mod = await import('vue-flank-layout')
    expect(mod.FlankLayout.name).toBe('FlankLayout')
    expect(typeof mod.FlankLayout.install).toBe('function')
    const entry = mod as Record<string, unknown>
    expect(entry.FLANK_LAYOUT_STYLE).toBeUndefined()
    expect(entry.install).toBeUndefined()
    expect(entry.default).toBeUndefined()
  })
})
