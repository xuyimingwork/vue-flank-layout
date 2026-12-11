import type { DefineComponent } from 'vue'
import { defineComponent, getCurrentInstance, h, isVue2, type PropType } from 'vue-demi'
import { ensureFlankLayoutStyle } from './style'
import type { FlankDirection, FlankLayoutItem, FlankLayoutProps } from './types'

const BLOCK = 'flank-layout'

const FlankLayoutOptions = defineComponent({
  name: 'FlankLayout',
  props: {
    direction: {
      type: String as PropType<FlankDirection>,
      default: 'row',
    },
    start: Object as PropType<FlankLayoutItem>,
    main: Object as PropType<FlankLayoutItem>,
    end: Object as PropType<FlankLayoutItem>,
  },
  setup(props, { slots }) {
    ensureFlankLayoutStyle()
    const instance = getCurrentInstance()

    return () => {
      const rows = (['start', 'main', 'end'] as const).map(key => {
        const slot = key === 'main' ? 'default' : key
        const child = props[key]
        const shown = child?.visible ?? !!slots[slot]
        const node = shown
          ? h(
              'div',
              {
                key,
                class: [`${BLOCK}__${key}`, child?.class],
                style: child?.style,
              },
              slots[slot]?.(),
            )
          : null
        return { key, shown, node }
      })
      const shown = rows.filter((row) => row.shown).map((row) => row.key)

      return h(
        'div',
        {
          class: [
            BLOCK,
            `${BLOCK}--${props.direction}`,
            shown.length ? `${BLOCK}--children-${shown.join('-')}` : undefined,
          ],
          // Vue 2's h() data uses `on` for native listeners. @click stays on
          // $listeners and does not fall through, so copy it onto the root.
          // Vue 3 applies the listener itself; passing `on` there would be an attribute.
          ...(isVue2
            ? {
                on: (instance?.proxy as { $listeners?: Record<string, unknown> } | null)?.$listeners,
              }
            : {}),
        },
        rows.map((row) => row.node),
      )
    }
  },
})

function install(app: { component(name: string, component: unknown): unknown }): void {
  app.component(FlankLayoutOptions.name ?? 'FlankLayout', FlankLayout)
}

export const FlankLayout = FlankLayoutOptions as DefineComponent<FlankLayoutProps> & {
  install(app: { component(name: string, component: unknown): unknown }): void
}

FlankLayout.install = install
