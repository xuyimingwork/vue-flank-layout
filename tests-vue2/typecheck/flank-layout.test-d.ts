import { describe, expectTypeOf, test } from 'vitest'
import { FlankLayout } from 'vue-flank-layout'
import type { FlankLayoutProps } from 'vue-flank-layout'

describe('FlankLayout types', () => {
  test('should accept flank props from the published declarations under Vue 2.7', () => {
    const props: FlankLayoutProps = {
      direction: 'row',
      start: { visible: false, class: 's', style: { height: '10px' } },
      end: { class: { end: true } },
    }
    expectTypeOf(props.direction).toEqualTypeOf<
      'row' | 'row-reverse' | 'column' | 'column-reverse' | undefined
    >()
    expectTypeOf(FlankLayout.install).toBeFunction()
  })
})
