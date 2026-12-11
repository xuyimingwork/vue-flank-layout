import { describe, expectTypeOf, test } from 'vitest'
import { createApp, h } from 'vue'
import { FlankLayout, flankLayoutCss } from 'vue-flank-layout'
import type { FlankChild, FlankDirection, FlankLayoutProps } from 'vue-flank-layout'

describe('FlankLayout types', () => {
  test('should accept flank props from the published declarations', () => {
    const props: FlankLayoutProps = {
      direction: 'column',
      start: { visible: true, class: 's', style: { width: '8px' } },
      main: { style: 'flex: 1' },
      end: { class: ['e', { on: true }] },
    }
    expectTypeOf(props.direction).toEqualTypeOf<FlankDirection | undefined>()
    expectTypeOf<FlankChild['visible']>().toEqualTypeOf<boolean | undefined>()
    expectTypeOf(flankLayoutCss).toBeString()
    expectTypeOf(FlankLayout.install).toBeFunction()
  })

  test('should accept direction and class on the component vnode', () => {
    createApp({
      setup() {
        return () =>
          h(FlankLayout, {
            class: 'extra',
            direction: 'row-reverse',
            start: { visible: false },
          })
      },
    })
  })

  test('should reject an unknown direction', () => {
    h(FlankLayout, {
      // @ts-expect-error direction is row | row-reverse | column | column-reverse
      direction: 'diagonal',
    })
  })
})
