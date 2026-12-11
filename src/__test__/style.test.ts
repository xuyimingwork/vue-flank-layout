import { describe, expect, it, vi } from 'vitest'
import { flankLayoutCss, FLANK_LAYOUT_STYLE_ID, ensureFlankLayoutStyle } from '../style'

describe('flankLayoutCss', () => {
  it('should keep region and placement rules without transition css', () => {
    expect(flankLayoutCss).toContain('.flank-layout > .flank-layout__main')
    expect(flankLayoutCss).toContain('flex: auto')
    expect(flankLayoutCss).toContain('flex-shrink: 0')
    expect(flankLayoutCss).toContain('justify-content: space-between')
    expect(flankLayoutCss).toContain('justify-content: flex-end')
    expect(flankLayoutCss).toContain('min-width: 0')
    expect(flankLayoutCss).toContain('min-height: 0')
    expect(flankLayoutCss).toContain('flex-direction: row;')
    expect(flankLayoutCss).toContain('flex-direction: row-reverse;')
    expect(flankLayoutCss).toContain('flex-direction: column;')
    expect(flankLayoutCss).toContain('flex-direction: column-reverse;')
    expect(flankLayoutCss).not.toContain('--flank-layout-direction')
    expect(flankLayoutCss).not.toContain('enter-active')
    expect(flankLayoutCss).not.toContain('max-width')
    expect(flankLayoutCss).not.toContain('max-height')
  })
})

describe('ensureFlankLayoutStyle', () => {
  it('should inject one style element when mounted twice', () => {
    ensureFlankLayoutStyle()
    ensureFlankLayoutStyle()
    const nodes = document.querySelectorAll(`#${FLANK_LAYOUT_STYLE_ID}`)
    expect(nodes).toHaveLength(1)
    expect(nodes[0]?.textContent).toContain('.flank-layout')
  })

  it('should skip injection when document is missing', () => {
    const realDocument = globalThis.document
    vi.stubGlobal('document', undefined)
    try {
      expect(() => ensureFlankLayoutStyle()).not.toThrow()
    } finally {
      vi.stubGlobal('document', realDocument)
    }
  })
})
