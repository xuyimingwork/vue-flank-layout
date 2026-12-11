import { h, isVue2, Transition, type Component, type VNode } from 'vue-demi'

/** True on vue-demi's Vue 2.7 build, false on its Vue 3 build. */
export { isVue2 }

/**
 * `<Transition name>` around one region element.
 * Vue 3's `Transition` comes from vue-demi. Vue 2.7's export is a stub that throws,
 * so the built-in `transition` tag is used instead. Its `h()` data keeps component props under `props`.
 */
export function hTransition(name: string, key: string, child: VNode | null): VNode {
  if (isVue2) {
    return h('transition', { key, props: { name } }, child ? [child] : [])
  }
  return h(Transition as Component, { key, name }, () => child)
}
