import Vue, { h, nextTick, reactive } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import { FlankLayout } from 'vue-flank-layout'
import { mountFlank } from '../helpers/mount'

const mounted: Array<{ destroy(): void }> = []

interface Vue2Child {
  componentOptions?: { propsData?: { name?: string } }
}

afterEach(() => {
  while (mounted.length) mounted.pop()?.destroy()
})

function useHost(options: Parameters<typeof mountFlank>[0]) {
  const host = mountFlank(options)
  mounted.push(host)
  return host
}

describe('FlankLayout', () => {
  it('should render start, main, and end under Vue 2.7', () => {
    const { el } = useHost({
      slots: {
        start: () => h('span', { class: 's' }, 'S'),
        default: () => h('span', { class: 'm' }, 'M'),
        end: () => h('span', { class: 'e' }, 'E'),
      },
    })
    expect(el.classList.contains('flank-layout')).toBe(true)
    expect(el.classList.contains('flank-layout--row')).toBe(true)
    expect(el.classList.contains('flank-layout--children-start-main-end')).toBe(true)
    expect(el.querySelector('.flank-layout__start')?.textContent).toBe('S')
    expect(el.querySelector('.flank-layout__main')?.textContent).toBe('M')
    expect(el.querySelector('.flank-layout__end')?.textContent).toBe('E')
    expect(el.getAttribute('style')).toBeNull()
    expect(getComputedStyle(el).display).toBe('flex')
    expect(getComputedStyle(el).flexDirection).toBe('row')
    expect(document.getElementById('vue-flank-layout')?.textContent).toContain('flex-direction: row;')
  })

  it('should hide a region when visible is false', () => {
    const { el } = useHost({
      props: { direction: 'column', start: { visible: false } },
      slots: {
        start: () => h('span', 'S'),
        default: () => h('span', 'M'),
      },
    })
    expect(el.classList.contains('flank-layout--column')).toBe(true)
    expect(getComputedStyle(el).flexDirection).toBe('column')
    expect(el.querySelector('.flank-layout__start')).toBeNull()
    expect(el.querySelector('.flank-layout__main')?.textContent).toBe('M')
  })

  it('should add children-end when only the end slot is passed', () => {
    const { el } = useHost({
      slots: { end: () => h('span', 'E') },
    })
    expect(el.classList.contains('flank-layout--children-end')).toBe(true)
  })

  it('should add children-start-end when main is absent', () => {
    const { el } = useHost({
      slots: {
        start: () => h('span', 'S'),
        end: () => h('span', 'E'),
      },
    })
    expect(el.classList.contains('flank-layout--children-start-end')).toBe(true)
  })

  it('should merge class, id, and click listeners onto the root', () => {
    let clicks = 0
    const { el } = useHost({
      class: 'extra',
      attrs: { id: 'box' },
      on: {
        click: () => {
          clicks += 1
        },
      },
      slots: { default: () => h('span', 'M') },
    })
    expect(el.id).toBe('box')
    expect(el.classList.contains('extra')).toBe(true)
    expect(el.classList.contains('flank-layout')).toBe(true)
    el.dispatchEvent(new Event('click'))
    expect(clicks).toBe(1)
  })

  it('should apply child class and style', () => {
    const { el } = useHost({
      props: { main: { class: 'main-extra', style: { color: 'blue' } } },
      slots: { default: () => h('span', 'M') },
    })
    const main = el.querySelector('.flank-layout__main') as HTMLElement
    expect(main.classList.contains('main-extra')).toBe(true)
    expect(main.style.color).toBe('blue')
  })

  it('should update regions when visible changes', async () => {
    const state = reactive({ visible: true })
    const Host = {
      setup() {
        return () =>
          h(FlankLayout as never, {
            props: { start: { visible: state.visible } },
            scopedSlots: {
              start: () => h('span', { class: 's' }, 'S'),
              default: () => h('span', 'M'),
            },
          })
      },
    }
    const vm = new Vue(Host as never)
    vm.$mount()
    document.body.appendChild(vm.$el)
    mounted.push({
      destroy() {
        vm.$destroy()
        vm.$el.parentNode?.removeChild(vm.$el)
      },
    })
    const el = vm.$el as HTMLElement
    expect(el.classList.contains('flank-layout--children-start-main')).toBe(true)
    state.visible = false
    await nextTick()
    expect(el.classList.contains('flank-layout--children-main')).toBe(true)
    expect(el.classList.contains('flank-layout--children-start-main')).toBe(false)
  })

  it('should wrap regions in the configured transition under Vue 2.7', () => {
    const Host = {
      setup() {
        return () =>
          h(FlankLayout as never, {
            props: {
              direction: 'column',
              transition: 'slide',
              end: { animate: 'grow' },
            },
            scopedSlots: {
              default: () => h('span', 'M'),
              end: () => h('span', 'E'),
            },
          })
      },
    }
    const vm = new Vue(Host as never)
    vm.$mount()
    document.body.appendChild(vm.$el)
    mounted.push({
      destroy() {
        vm.$destroy()
        vm.$el.parentNode?.removeChild(vm.$el)
      },
    })
    const el = vm.$el as HTMLElement
    expect(el.querySelector('.flank-layout__main')?.textContent).toBe('M')
    expect(el.querySelector('.flank-layout__end')?.textContent).toBe('E')
    const layout = vm.$children[0] as { _vnode?: { children?: Vue2Child[] } }
    const names = (layout._vnode?.children ?? []).flatMap((child) => {
      const name = child.componentOptions?.propsData?.name
      return typeof name === 'string' ? [name] : []
    })
    expect(names).toEqual(['slide', 'grow'])
  })

  it('should register FlankLayout when installed on Vue', () => {
    Vue.use(FlankLayout as never)
    expect(Vue.component('FlankLayout')).toBeTruthy()
  })
})
