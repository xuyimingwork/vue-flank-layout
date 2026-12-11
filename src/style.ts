/**
 * Layout rules ported from vue-mobius Flex.
 * Class block is `flank-layout` (the Flex block was `mo-flex`).
 * Transition CSS is not included; callers style the `<Transition>` name they pass.
 */
export const flankLayoutCss: string = `
.flank-layout {
  display: flex;
  box-sizing: border-box;
}

.flank-layout > .flank-layout__main {
  flex: auto;
}

.flank-layout > .flank-layout__start,
.flank-layout > .flank-layout__end {
  flex-shrink: 0;
}

.flank-layout--row {
  flex-direction: row;
}

.flank-layout--row-reverse {
  flex-direction: row-reverse;
}

.flank-layout--row,
.flank-layout--row-reverse {
  width: 100%;
  overflow-x: auto;
}

.flank-layout--row > .flank-layout__main,
.flank-layout--row-reverse > .flank-layout__main {
  min-width: 0;
  overflow-x: auto;
}

.flank-layout--column {
  flex-direction: column;
}

.flank-layout--column-reverse {
  flex-direction: column-reverse;
}

.flank-layout--column,
.flank-layout--column-reverse {
  height: 100%;
  overflow-y: auto;
}

.flank-layout--column > .flank-layout__main,
.flank-layout--column-reverse > .flank-layout__main {
  min-height: 0;
  overflow-y: auto;
}

.flank-layout--children-start-end {
  justify-content: space-between;
}

.flank-layout--children-end {
  justify-content: flex-end;
}
`

export const FLANK_LAYOUT_STYLE_ID = 'vue-flank-layout'

/** Inject the layout stylesheet once. No-op when `document` is missing (SSR). */
export function ensureFlankLayoutStyle(): void {
  if (typeof document === 'undefined') return
  if (document.getElementById(FLANK_LAYOUT_STYLE_ID)) return
  const style = document.createElement('style')
  style.id = FLANK_LAYOUT_STYLE_ID
  style.textContent = flankLayoutCss
  document.head.appendChild(style)
}
