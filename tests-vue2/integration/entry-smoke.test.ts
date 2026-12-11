import { describe, expect, it } from 'vitest'

describe('vue-flank-layout entry', () => {
  it('should import FlankLayout from the published entry under Vue 2.7', async () => {
    const mod = await import('vue-flank-layout')
    expect(mod.FlankLayout.name).toBe('FlankLayout')
    expect(mod.default).toBe(mod.FlankLayout)
    expect(typeof mod.FlankLayout.install).toBe('function')
    expect(mod.flankLayoutCss).toContain('.flank-layout')
  })
})
