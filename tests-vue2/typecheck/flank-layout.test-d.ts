import { describe, expectTypeOf, test } from 'vitest'
import { FlankLayout, flankLayoutCss } from 'vue-flank-layout'
import type { FlankDirection, FlankLayoutProps, FlankTransition } from 'vue-flank-layout'

describe('FlankLayout types', () => {
  test('should accept flank props from the published declarations under Vue 2.7', () => {
    const props: FlankLayoutProps = {
      direction: 'row',
      transition: 'fade',
      start: { visible: false, class: 's', style: { height: '10px' }, animate: 'slide' },
      end: { class: { end: true } },
    }
    expectTypeOf(props.direction).toEqualTypeOf<FlankDirection | undefined>()
    expectTypeOf(props.transition).toEqualTypeOf<FlankTransition | undefined>()
    expectTypeOf(flankLayoutCss).toBeString()
    expectTypeOf(FlankLayout.install).toBeFunction()
  })
})
