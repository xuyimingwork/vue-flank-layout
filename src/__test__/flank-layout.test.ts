import { defineComponent, h, nextTick, ref, Transition } from 'vue'
import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { FlankLayout, install } from '../flank-layout'
import { FLANK_LAYOUT_STYLE_ID } from '../style'

const wrappers: VueWrapper[] = []

function mountLayout(
  props?: Record<string, unknown>,
  slots?: Record<string, string>,
  attrs?: Record<string, unknown>,
) {
  const wrapper = mount(FlankLayout, { props, slots, attrs })
  wrappers.push(wrapper)
  return wrapper
}

afterEach(() => {
  while (wrappers.length) wrappers.pop()?.unmount()
})

describe('FlankLayout', () => {
  describe('regions', () => {
    it('should render no regions when no slots are passed', () => {
      const wrapper = mountLayout()
      expect(wrapper.find('.flank-layout__start').exists()).toBe(false)
      expect(wrapper.find('.flank-layout__main').exists()).toBe(false)
      expect(wrapper.find('.flank-layout__end').exists()).toBe(false)
      expect(wrapper.classes()).toContain('flank-layout')
      expect(wrapper.classes()).toContain('flank-layout--row')
      expect(wrapper.classes().some((name) => name.startsWith('flank-layout--children'))).toBe(false)
    })

    it('should render start, main, and end when those slots are passed', () => {
      const wrapper = mountLayout(undefined, {
        start: '<span class="s">S</span>',
        default: '<span class="m">M</span>',
        end: '<span class="e">E</span>',
      })
      expect(wrapper.get('.flank-layout__start').text()).toBe('S')
      expect(wrapper.get('.flank-layout__main').text()).toBe('M')
      expect(wrapper.get('.flank-layout__end').text()).toBe('E')
      expect(wrapper.classes()).toContain('flank-layout--children-start-main-end')
      const order = wrapper.findAll('[class*="flank-layout__"]').map((node) => {
        return node.classes().find((name) => name.startsWith('flank-layout__'))
      })
      expect(order).toEqual([
        'flank-layout__start',
        'flank-layout__main',
        'flank-layout__end',
      ])
    })

    it('should hide a region when visible is false', () => {
      const wrapper = mountLayout(
        { start: { visible: false }, end: { visible: true } },
        { start: 'S', default: 'M' },
      )
      expect(wrapper.find('.flank-layout__start').exists()).toBe(false)
      expect(wrapper.get('.flank-layout__main').text()).toBe('M')
      expect(wrapper.find('.flank-layout__end').exists()).toBe(true)
      expect(wrapper.classes()).toContain('flank-layout--children-main-end')
    })

    it('should show a region when visible is true even without its slot', () => {
      const wrapper = mountLayout({ main: { visible: true } })
      expect(wrapper.find('.flank-layout__main').exists()).toBe(true)
      expect(wrapper.get('.flank-layout__main').text()).toBe('')
    })

    it('should update regions when a slot appears before update', async () => {
      const showStart = ref(false)
      const Host = defineComponent({
        setup() {
          return () =>
            h(
              FlankLayout,
              null,
              {
                default: () => h('span', { class: 'm' }, 'M'),
                ...(showStart.value
                  ? { start: () => h('span', { class: 's' }, 'S') }
                  : {}),
              },
            )
        },
      })
      const wrapper = mount(Host)
      wrappers.push(wrapper)
      expect(wrapper.find('.flank-layout__start').exists()).toBe(false)
      expect(wrapper.classes()).toContain('flank-layout--children-main')

      showStart.value = true
      await nextTick()
      expect(wrapper.get('.flank-layout__start').text()).toBe('S')
      expect(wrapper.classes()).toContain('flank-layout--children-start-main')
    })

    it('should drop a region from the placement class when visible becomes false', async () => {
      const visible = ref(true)
      const Host = defineComponent({
        setup() {
          return () =>
            h(
              FlankLayout,
              { start: { visible: visible.value } },
              {
                start: () => h('span', 'S'),
                default: () => h('span', 'M'),
              },
            )
        },
      })
      const wrapper = mount(Host)
      wrappers.push(wrapper)
      expect(wrapper.get('.flank-layout').classes()).toContain('flank-layout--children-start-main')

      visible.value = false
      await nextTick()
      expect(wrapper.get('.flank-layout').classes()).toContain('flank-layout--children-main')
      expect(wrapper.get('.flank-layout').classes()).not.toContain('flank-layout--children-start-main')
    })
  })

  describe('direction', () => {
    it('should lay out as a row when direction is omitted', () => {
      const wrapper = mountLayout(undefined, { default: 'M' })
      const el = wrapper.element as HTMLElement
      const style = getComputedStyle(el)
      expect(wrapper.classes()).toContain('flank-layout--row')
      expect(el.getAttribute('style')).toBeNull()
      expect(style.display).toBe('flex')
      expect(style.boxSizing).toBe('border-box')
      expect(style.flexDirection).toBe('row')
      expect(wrapper.findComponent(Transition).exists()).toBe(false)
    })

    it('should lay out as a column when direction is column', () => {
      const wrapper = mountLayout({ direction: 'column' }, { default: 'M', end: 'E' })
      expect(wrapper.classes()).toContain('flank-layout--column')
      expect(getComputedStyle(wrapper.element).flexDirection).toBe('column')
    })

    it('should lay out as a reversed row when direction is row-reverse', () => {
      const wrapper = mountLayout({ direction: 'row-reverse' }, { default: 'M' })
      expect(wrapper.classes()).toContain('flank-layout--row-reverse')
      expect(getComputedStyle(wrapper.element).flexDirection).toBe('row-reverse')
    })

    it('should lay out as a reversed column when direction is column-reverse', () => {
      const wrapper = mountLayout({ direction: 'column-reverse' }, { start: 'S' })
      expect(wrapper.classes()).toContain('flank-layout--column-reverse')
      expect(getComputedStyle(wrapper.element).flexDirection).toBe('column-reverse')
    })
  })

  describe('transition', () => {
    it('should use the given name when transition is set', () => {
      const wrapper = mountLayout(
        { direction: 'column', transition: 'slide' },
        { default: 'M', end: 'E' },
      )
      expect(wrapper.findAllComponents(Transition).map((node) => node.props('name'))).toEqual([
        'slide',
        'slide',
      ])
    })

    it('should let a region animate name override the layout transition', () => {
      const wrapper = mountLayout(
        {
          transition: 'fade',
          start: { animate: 'slide' },
        },
        { start: 'S', default: 'M', end: 'E' },
      )
      expect(wrapper.findAllComponents(Transition).map((node) => node.props('name'))).toEqual([
        'slide',
        'fade',
        'fade',
      ])
    })

    it('should keep the transition mounted when a shown region hides', async () => {
      const visible = ref(true)
      const Host = defineComponent({
        setup() {
          return () =>
            h(
              FlankLayout,
              { transition: 'fade', end: { visible: visible.value } },
              {
                default: () => h('span', 'M'),
                end: () => h('span', 'E'),
              },
            )
        },
      })
      const wrapper = mount(Host)
      wrappers.push(wrapper)
      expect(wrapper.findAllComponents(Transition).map((node) => node.props('name'))).toEqual([
        'fade',
        'fade',
      ])

      visible.value = false
      await nextTick()
      expect(wrapper.findAllComponents(Transition).map((node) => node.props('name'))).toEqual([
        'fade',
        'fade',
      ])
      expect(wrapper.get('.flank-layout').classes()).toContain('flank-layout--children-main')
    })

    it('should transition one region when only that region sets animate', () => {
      const wrapper = mountLayout(
        { direction: 'column', end: { animate: 'fade' } },
        { default: 'M', end: 'E' },
      )
      expect(wrapper.findAllComponents(Transition)).toHaveLength(1)
      expect(wrapper.findComponent(Transition).props('name')).toBe('fade')
      expect(wrapper.get('.flank-layout__main').text()).toBe('M')
      expect(wrapper.get('.flank-layout__end').text()).toBe('E')
    })
  })

  describe('child options', () => {
    it('should apply class and style on a region when child config provides them', () => {
      const wrapper = mountLayout(
        {
          main: { class: 'main-extra', style: { color: 'rgb(0, 0, 255)' } },
          end: { class: { boxed: true }, style: 'width: 12px' },
        },
        { default: 'M', end: 'E' },
      )
      const main = wrapper.get('.flank-layout__main')
      expect(main.classes()).toContain('main-extra')
      expect((main.element as HTMLElement).style.color).toBe('rgb(0, 0, 255)')
      const end = wrapper.get('.flank-layout__end')
      expect(end.classes()).toContain('boxed')
      expect((end.element as HTMLElement).style.width).toBe('12px')
    })
  })

  describe('placement classes', () => {
    it('should add children-end when only the end slot is passed', () => {
      const wrapper = mountLayout(undefined, { end: 'E' })
      expect(wrapper.classes()).toContain('flank-layout--children-end')
    })

    it('should add children-start-end when start and end are passed without main', () => {
      const wrapper = mountLayout(undefined, { start: 'S', end: 'E' })
      expect(wrapper.classes()).toContain('flank-layout--children-start-end')
    })
  })

  describe('attrs', () => {
    it('should merge class, style, and attributes onto the root', () => {
      const wrapper = mountLayout(
        undefined,
        { default: 'M' },
        { id: 'box', class: 'extra', style: { display: 'inline-flex', color: 'red' } },
      )
      const el = wrapper.element as HTMLElement
      expect(el.id).toBe('box')
      expect(wrapper.classes()).toContain('flank-layout')
      expect(wrapper.classes()).toContain('extra')
      expect(el.style.display).toBe('inline-flex')
      expect(el.style.color).toBe('red')
      expect(el.style.flexDirection).toBe('')
      expect(getComputedStyle(el).flexDirection).toBe('row')
    })
  })

  describe('install', () => {
    it('should register FlankLayout when install is called', () => {
      const Host = defineComponent({
        setup() {
          return () => h('div')
        },
      })
      const wrapper = mount(Host)
      wrappers.push(wrapper)
      install(wrapper.vm.$.appContext.app)
      expect(wrapper.vm.$.appContext.app.component('FlankLayout')).toBe(FlankLayout)
      expect(FlankLayout.install).toBe(install)
    })
  })

  describe('style', () => {
    it('should inject layout css when the component is mounted', () => {
      mountLayout(undefined, { default: 'M' })
      const style = document.getElementById(FLANK_LAYOUT_STYLE_ID)
      expect(style?.textContent).toContain('justify-content: space-between')
    })
  })

  describe('server render', () => {
    it('should render regions when rendered to a string', async () => {
      const app = createSSRApp({
        render() {
          return h(
            FlankLayout,
            { direction: 'column' },
            {
              start: () => 'S',
              default: () => 'M',
              end: () => 'E',
            },
          )
        },
      })
      const html = await renderToString(app)
      expect(html).toContain('flank-layout--column')
      expect(html).toContain('flank-layout__start')
      expect(html).toContain('flank-layout__main')
      expect(html).toContain('flank-layout__end')
      expect(html).toContain('S')
      expect(html).toContain('M')
      expect(html).toContain('E')
    })

    it('should render regions when transition is enabled', async () => {
      const app = createSSRApp({
        render() {
          return h(FlankLayout, { transition: 'slide', end: { animate: 'grow' } }, {
            default: () => 'M',
            end: () => 'E',
          })
        },
      })
      const html = await renderToString(app)
      expect(html).toContain('flank-layout__main')
      expect(html).toContain('flank-layout__end')
      expect(html).toContain('M')
      expect(html).toContain('E')
    })
  })
})
