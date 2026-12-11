import { defineComponent, h, nextTick, ref } from 'vue'
import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { FlankLayout } from 'vue-flank-layout'

const wrappers: VueWrapper[] = []

afterEach(() => {
  while (wrappers.length) wrappers.pop()?.unmount()
})

describe('FlankLayout', () => {
  it('should render start, main, and end from the built package', () => {
    const wrapper = mount(FlankLayout, {
      slots: {
        start: '<span>S</span>',
        default: '<span>M</span>',
        end: '<span>E</span>',
      },
    })
    wrappers.push(wrapper)
    expect(wrapper.classes()).toContain('flank-layout--row')
    expect(wrapper.classes()).toContain('flank-layout--children-start-main-end')
    expect(wrapper.get('.flank-layout__start').text()).toBe('S')
    expect(wrapper.get('.flank-layout__main').text()).toBe('M')
    expect(wrapper.get('.flank-layout__end').text()).toBe('E')
    expect((wrapper.element as HTMLElement).getAttribute('style')).toBeNull()
    expect(getComputedStyle(wrapper.element).display).toBe('flex')
    expect(getComputedStyle(wrapper.element).flexDirection).toBe('row')
    expect(document.getElementById('vue-flank-layout')?.textContent).toContain('flex-direction: row;')
  })

  it('should hide a region when visible is false', () => {
    const wrapper = mount(FlankLayout, {
      props: { direction: 'column', start: { visible: false } },
      slots: { start: 'S', default: 'M' },
    })
    wrappers.push(wrapper)
    expect(wrapper.classes()).toContain('flank-layout--column')
    expect(wrapper.find('.flank-layout__start').exists()).toBe(false)
    expect(wrapper.get('.flank-layout__main').text()).toBe('M')
    expect(getComputedStyle(wrapper.element).flexDirection).toBe('column')
  })

  it('should place end-only content with children-end', () => {
    const wrapper = mount(FlankLayout, { slots: { end: 'E' } })
    wrappers.push(wrapper)
    expect(wrapper.classes()).toContain('flank-layout--children-end')
  })

  it('should space start and end when main is absent', () => {
    const wrapper = mount(FlankLayout, { slots: { start: 'S', end: 'E' } })
    wrappers.push(wrapper)
    expect(wrapper.classes()).toContain('flank-layout--children-start-end')
  })

  it('should merge fallthrough class and id onto the root', () => {
    const wrapper = mount(FlankLayout, {
      attrs: { id: 'box', class: 'extra' },
      slots: { default: 'M' },
    })
    wrappers.push(wrapper)
    expect(wrapper.attributes('id')).toBe('box')
    expect(wrapper.classes()).toContain('extra')
    expect(wrapper.classes()).toContain('flank-layout')
  })

  it('should update regions when a slot appears', async () => {
    const showEnd = ref(false)
    const Host = defineComponent({
      setup() {
        return () =>
          h(FlankLayout, null, {
            default: () => 'M',
            ...(showEnd.value ? { end: () => 'E' } : {}),
          })
      },
    })
    const wrapper = mount(Host)
    wrappers.push(wrapper)
    expect(wrapper.classes()).toContain('flank-layout--children-main')
    showEnd.value = true
    await nextTick()
    expect(wrapper.get('.flank-layout__end').text()).toBe('E')
    expect(wrapper.classes()).toContain('flank-layout--children-main-end')
  })

  it('should wrap regions in the configured transition', () => {
    const wrapper = mount(FlankLayout, {
      props: {
        direction: 'column',
        transition: 'slide',
        end: { animate: 'grow' },
      },
      slots: { default: 'M', end: 'E' },
    })
    wrappers.push(wrapper)
    expect(wrapper.findAllComponents({ name: 'Transition' }).map((node) => node.props('name'))).toEqual([
      'slide',
      'grow',
    ])
    expect(wrapper.get('.flank-layout__main').text()).toBe('M')
    expect(wrapper.get('.flank-layout__end').text()).toBe('E')
  })

  it('should register the component when install is called', () => {
    const wrapper = mount(defineComponent({ setup: () => () => h('div') }))
    wrappers.push(wrapper)
    wrapper.vm.$.appContext.app.use(FlankLayout)
    expect(wrapper.vm.$.appContext.app.component('FlankLayout')).toBeTruthy()
  })
})
