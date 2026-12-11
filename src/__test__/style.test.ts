import { describe, expect, it, vi } from 'vitest'
import { FLANK_LAYOUT_STYLE, FLANK_LAYOUT_STYLE_ID, ensureFlankLayoutStyle } from '../style'

describe('FLANK_LAYOUT_STYLE', () => {
  it('should keep region and placement rules', () => {
    expect(FLANK_LAYOUT_STYLE).toContain('.flank-layout > .flank-layout__main')
    expect(FLANK_LAYOUT_STYLE).toContain('flex: auto')
    expect(FLANK_LAYOUT_STYLE).toContain('flex-shrink: 0')
    expect(FLANK_LAYOUT_STYLE).toContain('justify-content: space-between')
    expect(FLANK_LAYOUT_STYLE).toContain('justify-content: flex-end')
    expect(FLANK_LAYOUT_STYLE).toContain('min-width: 0')
    expect(FLANK_LAYOUT_STYLE).toContain('min-height: 0')
    expect(FLANK_LAYOUT_STYLE).toContain('flex-direction: row;')
    expect(FLANK_LAYOUT_STYLE).toContain('flex-direction: row-reverse;')
    expect(FLANK_LAYOUT_STYLE).toContain('flex-direction: column;')
    expect(FLANK_LAYOUT_STYLE).toContain('flex-direction: column-reverse;')
    expect(FLANK_LAYOUT_STYLE).not.toContain('--flank-layout-direction')
    expect(FLANK_LAYOUT_STYLE).not.toContain('enter-active')
    expect(FLANK_LAYOUT_STYLE).not.toContain('max-width')
    expect(FLANK_LAYOUT_STYLE).not.toContain('max-height')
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
