import { describe, expectTypeOf, test } from 'vitest'
import { createApp, h } from 'vue'
import { FlankLayout, flankLayoutCss } from 'vue-flank-layout'
import type { FlankChild, FlankDirection, FlankLayoutProps, FlankTransition } from 'vue-flank-layout'

describe('FlankLayout types', () => {
  test('should accept flank props from the published declarations', () => {
    const props: FlankLayoutProps = {
      direction: 'column',
      transition: 'slide',
      start: { visible: true, class: 's', style: { width: '8px' }, animate: 'slide' },
      main: { style: 'flex: 1' },
      end: { class: ['e', { on: true }], animate: 'fade' },
    }
    expectTypeOf(props.direction).toEqualTypeOf<FlankDirection | undefined>()
    expectTypeOf(props.transition).toEqualTypeOf<FlankTransition | undefined>()
    expectTypeOf<FlankChild['animate']>().toEqualTypeOf<FlankTransition | undefined>()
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
            transition: 'slide',
            start: { visible: false },
          })
      },
    })
  })

  test('should reject a boolean transition', () => {
    h(FlankLayout, {
      // @ts-expect-error transition is a name string
      transition: true,
    })
  })

  test('should reject an unknown direction', () => {
    h(FlankLayout, {
      // @ts-expect-error direction is row | row-reverse | column | column-reverse
      direction: 'diagonal',
    })
  })
})
