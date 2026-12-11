import { describe, expect, it } from 'vitest'

describe('vue-flank-layout entry', () => {
  it('should import FlankLayout from the published entry under Vue 3', async () => {
    const mod = await import('vue-flank-layout')
    expect(mod.FlankLayout.name).toBe('FlankLayout')
    expect(mod.default).toBe(mod.FlankLayout)
    expect(mod.FlankLayout.install).toBe(mod.install)
    expect(mod.flankLayoutCss).toContain('.flank-layout')
  })
})
