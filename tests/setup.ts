import { afterEach } from 'vitest'
import { FLANK_LAYOUT_STYLE_ID } from '../src/style'

afterEach(() => {
  document.getElementById(FLANK_LAYOUT_STYLE_ID)?.remove()
  document.body.innerHTML = ''
})
