import {
  defineComponent,
  getCurrentInstance,
  h,
  type PropType,
  type VNode,
} from 'vue-demi'
import { hTransition, isVue2 } from './compat'
import { ensureFlankLayoutStyle } from './style'
import type { FlankChild, FlankDirection, FlankLayoutApp, FlankLayoutComponent } from './types'

const BLOCK = 'flank-layout'
const REGION_KEYS = ['start', 'main', 'end'] as const

type RegionKey = (typeof REGION_KEYS)[number]

function slotNameOf(key: RegionKey): string {
  return key === 'main' ? 'default' : key
}

const FlankLayoutOptions = defineComponent({
  name: 'FlankLayout',
  props: {
    direction: {
      type: String as PropType<FlankDirection>,
      default: 'row',
    },
    start: Object as PropType<FlankChild>,
    main: Object as PropType<FlankChild>,
    end: Object as PropType<FlankChild>,
    transition: String,
  },
  setup(props, { slots }) {
    ensureFlankLayoutStyle()
    const instance = getCurrentInstance()

    function transitionNameFor(key: RegionKey): string | undefined {
      const animate = props[key]?.animate
      const choice = animate !== undefined ? animate : props.transition
      if (typeof choice === 'string' && choice) return choice
      return undefined
    }

    // `visible` wins when the config sets it. Otherwise the region is shown
    // only when that slot was passed. Read slots here: this runs from render,
    // after Vue has already updated them, including a v-if on the slot.
    function shownRegions(): RegionKey[] {
      return REGION_KEYS.filter((key) => {
        const child = props[key]
        if (child && typeof child === 'object' && 'visible' in child) return !!child.visible
        return !!slots[slotNameOf(key)]
      })
    }

    // Regions that have been shown with a transition name. The <Transition>
    // has to stay mounted when the region hides: if it unmounts with the
    // region, Vue skips leave, and the next show is a fresh mount with no enter.
    let heldTransitions: RegionKey[] = []

    function rememberHeld(shown: readonly RegionKey[]) {
      const next = new Set(heldTransitions)
      for (const key of REGION_KEYS) {
        const name = transitionNameFor(key)
        if (!name) next.delete(key)
        else if (shown.includes(key)) next.add(key)
      }
      heldTransitions = REGION_KEYS.filter((key) => next.has(key))
    }

    function renderRegion(key: RegionKey, shown: boolean, held: boolean): VNode | null {
      const name = transitionNameFor(key)
      const mountTransition = !!name && (shown || held)
      if (!shown && !mountTransition) return null
      const child = props[key]
      const region = shown
        ? h(
            'div',
            {
              key,
              class: [`${BLOCK}__${key}`, child?.class],
              style: child?.style,
            },
            slots[slotNameOf(key)]?.(),
          )
        : null
      if (!name || !mountTransition) return region
      return hTransition(name, key, region)
    }

    return () => {
      const names = shownRegions()
      rememberHeld(names)
      const held = heldTransitions
      const ownClass = [
        BLOCK,
        `${BLOCK}--${props.direction}`,
        names.length > 0 ? `${BLOCK}--children-${names.join('-')}` : '',
      ].filter(Boolean)
      return h(
        'div',
        {
          class: ownClass,
          // Vue 2's h() data uses `on` for native listeners. @click stays on
          // $listeners and does not fall through, so copy it onto the root.
          // Vue 3 applies the listener itself; passing `on` there would be an attribute.
          ...(isVue2
            ? {
                on: (instance?.proxy as { $listeners?: Record<string, unknown> } | null)?.$listeners,
              }
            : {}),
        },
        REGION_KEYS.flatMap((key) => {
          const node = renderRegion(key, names.includes(key), held.includes(key))
          return node ? [node] : []
        }),
      )
    }
  },
})

export const FlankLayout = FlankLayoutOptions as FlankLayoutComponent

export function install(app: FlankLayoutApp): void {
  app.component(FlankLayoutOptions.name ?? 'FlankLayout', FlankLayout)
}

FlankLayout.install = install
