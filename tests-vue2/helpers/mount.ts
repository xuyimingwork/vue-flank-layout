import Vue, { defineComponent, h, type VNode } from 'vue'
import { FlankLayout } from 'vue-flank-layout'

export interface MountFlankOptions {
  props?: Record<string, unknown>
  class?: unknown
  attrs?: Record<string, unknown>
  on?: Record<string, Function>
  slots?: Record<string, () => VNode | VNode[]>
}

/** Vue 2.7 `h()` keeps props and named slots on vnode data, not the Vue 3 flat props object. */
export function mountFlank(options: MountFlankOptions = {}) {
  const Host = defineComponent({
    setup() {
      return () => {
        const data: Record<string, unknown> = {}
        if (options.props) data.props = options.props
        if (options.class != null) data.class = options.class
        if (options.attrs) data.attrs = options.attrs
        if (options.on) data.on = options.on
        if (options.slots) data.scopedSlots = options.slots
        return h(FlankLayout as never, data)
      }
    },
  })
  const vm = new Vue(Host as never)
  vm.$mount()
  document.body.appendChild(vm.$el)
  return {
    el: vm.$el as HTMLElement,
    destroy() {
      vm.$destroy()
      vm.$el.parentNode?.removeChild(vm.$el)
    },
  }
}
