import type { FlankChild, FlankDirection } from '../../src/types'

export const regionKeys = ['start', 'main', 'end'] as const
export type RegionKey = (typeof regionKeys)[number]

export type VisibleMode = 'auto' | 'show' | 'hide'
export type ContentSize = 'short' | 'medium' | 'long'
export type MotionName = '' | 'flank-fade' | 'flank-slide'
export type AnimateMode = 'inherit' | 'flank-fade' | 'flank-slide' | 'off'
export type FrameWidth = 'full' | '640' | '420'

export interface RegionState {
  slot: boolean
  visible: VisibleMode
  content: ContentSize
  animate: AnimateMode
}

export interface PlaygroundState {
  direction: FlankDirection
  transition: MotionName
  start: RegionState
  main: RegionState
  end: RegionState
  bindClassStyle: boolean
  frameHeight: number
  frameWidth: FrameWidth
}

export const directions: FlankDirection[] = ['row', 'row-reverse', 'column', 'column-reverse']

export const directionOrigin: Record<FlankDirection, string> = {
  row: '左',
  'row-reverse': '右',
  column: '上',
  'column-reverse': '下',
}

export const contentSizes: { id: ContentSize; label: string }[] = [
  { id: 'short', label: '短' },
  { id: 'medium', label: '中' },
  { id: 'long', label: '长' },
]

export const visibleModes: { id: VisibleMode; label: string }[] = [
  { id: 'auto', label: '自动' },
  { id: 'show', label: '显示' },
  { id: 'hide', label: '隐藏' },
]

export const regionMeta: Record<RegionKey, { slot: string; title: string }> = {
  start: { slot: '#start', title: '起点' },
  main: { slot: '#default', title: '主栏' },
  end: { slot: '#end', title: '终点' },
}

export interface Preset {
  id: string
  label: string
  summary: string
  state: PlaygroundState
}

function region(partial?: Partial<RegionState>): RegionState {
  return {
    slot: true,
    visible: 'auto',
    content: 'short',
    animate: 'inherit',
    ...partial,
  }
}

export function make(partial?: {
  direction?: FlankDirection
  transition?: MotionName
  start?: Partial<RegionState>
  main?: Partial<RegionState>
  end?: Partial<RegionState>
  bindClassStyle?: boolean
  frameHeight?: number
  frameWidth?: FrameWidth
}): PlaygroundState {
  return {
    direction: partial?.direction ?? 'row',
    transition: partial?.transition ?? '',
    start: region(partial?.start),
    main: region(partial?.main),
    end: region(partial?.end),
    bindClassStyle: partial?.bindClassStyle ?? false,
    frameHeight: partial?.frameHeight ?? 360,
    frameWidth: partial?.frameWidth ?? 'full',
  }
}

export const presets: Preset[] = [
  {
    id: 'three',
    label: '三栏',
    summary: '主栏吃掉剩余空间，两侧按内容收缩。',
    state: make(),
  },
  {
    id: 'end',
    label: '靠末端',
    summary: '只剩 end 时，整组靠向主轴末端。',
    state: make({
      start: { slot: false },
      main: { slot: false },
      end: { content: 'medium' },
    }),
  },
  {
    id: 'split',
    label: '两端',
    summary: '只有 start 和 end 时，两端对齐。',
    state: make({
      main: { slot: false },
      start: { content: 'medium' },
      end: { content: 'medium' },
    }),
  },
  {
    id: 'column',
    label: '纵向',
    summary: '列方向默认撑满父级高度，适合页头、内容和页尾。',
    state: make({
      direction: 'column',
      start: { content: 'medium' },
      main: { content: 'medium' },
      end: { content: 'medium' },
    }),
  },
  {
    id: 'reverse',
    label: '反向',
    summary: '主轴起点换到对面，DOM 顺序不变。',
    state: make({ direction: 'row-reverse' }),
  },
  {
    id: 'visible',
    label: '显隐',
    summary: 'visible 盖过插槽：可以藏起已有插槽，也可以空出一栏。',
    state: make({
      start: { visible: 'hide', content: 'medium' },
      main: { content: 'medium' },
      end: { slot: false, visible: 'show' },
    }),
  },
  {
    id: 'motion',
    label: '过渡',
    summary: '根上的名字作用到各栏，单栏的 animate 可以盖掉或关掉。',
    state: make({
      transition: 'flank-fade',
      start: { animate: 'flank-slide' },
      end: { animate: 'off' },
    }),
  },
  {
    id: 'scroll',
    label: '滚动',
    summary: '主栏在自己内部滚动，页头和页尾留在原位。',
    state: make({
      direction: 'column',
      frameHeight: 240,
      main: { content: 'long' },
    }),
  },
  {
    id: 'style',
    label: '样式',
    summary: 'class 和 style 写在区域配置上，落到对应节点。',
    state: make({ bindClassStyle: true }),
  },
]

/** Same rule as `regions` in src/flank-layout.ts: `visible` wins over the slot. */
export function activeRegions(state: PlaygroundState): RegionKey[] {
  return regionKeys.filter((key) => {
    const item = state[key]
    if (item.visible === 'show') return true
    if (item.visible === 'hide') return false
    return item.slot
  })
}

export function placementText(keys: RegionKey[]): string {
  const id = keys.join('-')
  if (id === '') return '三个区域都没有渲染。'
  if (id === 'end') return '只剩 end，靠向主轴末端（justify-content: flex-end）。'
  if (id === 'start-end') return '只有 start 和 end，两端对齐（justify-content: space-between）。'
  if (keys.includes('main')) return '主栏 flex: auto，吃掉剩余空间；两侧 flex-shrink: 0，按内容收缩。'
  return '当前区域靠主轴起点排列。'
}

export function activeRules(state: PlaygroundState): string[] {
  const keys = activeRegions(state)
  const column = state.direction === 'column' || state.direction === 'column-reverse'
  const rules = [
    placementText(keys),
    column
      ? '纵向默认 height: 100%，主栏 min-height: 0，超出时在主栏内滚动。'
      : '横向默认 width: 100%，主栏 min-width: 0，超出时在主栏内滚动。',
  ]
  if (state.direction.endsWith('reverse')) {
    rules.push('反向只换主轴起点，DOM 里仍然是 start、main、end。')
  }
  for (const key of regionKeys) {
    const item = state[key]
    if (item.visible === 'hide' && item.slot) {
      rules.push(`${key} 的插槽还在，visible 为 false，所以不渲染。`)
    }
    if (item.visible === 'show' && !item.slot) {
      rules.push(`${key} 没有插槽，但 visible 为 true，所以留下一个空节点。`)
    }
  }
  if (usesMotion(state)) {
    rules.push('过渡名交给 <Transition>。对应 CSS 由页面提供，组件不注入。')
  }
  if (state.bindClassStyle) {
    rules.push('main 的描边和 end 的条纹来自区域自己的 class、style。')
  }
  return rules
}

/** Same choice as `transitionNameFor` in src/flank-layout.ts. */
export function resolvedMotion(state: PlaygroundState, key: RegionKey): MotionName | 'flank-fade' | 'flank-slide' | '' {
  const mode = state[key].animate
  if (mode === 'off') return ''
  if (mode === 'inherit') return state.transition
  return mode
}

export function usesMotion(state: PlaygroundState): boolean {
  return regionKeys.some((key) => resolvedMotion(state, key) !== '')
}

export function childProp(key: RegionKey, state: PlaygroundState): FlankChild | undefined {
  const item = state[key]
  const child: FlankChild = {}
  if (item.visible === 'show') child.visible = true
  if (item.visible === 'hide') child.visible = false
  if (item.animate === 'off') child.animate = ''
  if (item.animate === 'flank-fade' || item.animate === 'flank-slide') child.animate = item.animate
  if (state.bindClassStyle && key === 'main') {
    child.class = 'flank-demo-focus'
    child.style = { boxShadow: 'inset 0 0 0 2px #221e1a' }
  }
  if (state.bindClassStyle && key === 'end') {
    child.class = { 'flank-demo-boxed': true }
    child.style = { minWidth: '96px' }
  }
  return Object.keys(child).length > 0 ? child : undefined
}

function slotText(key: RegionKey, size: ContentSize): string {
  if (key === 'start') {
    if (size === 'medium') return '导航 · 文档 · 示例'
    if (size === 'long') return '文件 编辑 选择 查看 转到 运行 终端'
    return '开始'
  }
  if (key === 'end') {
    if (size === 'medium') return '保存 · 发布'
    if (size === 'long') return '草稿 已保存 主分支 无诊断'
    return '结束'
  }
  if (size === 'medium') return '主栏占据剩下的空间，两侧按内容收缩。'
  if (size === 'long') return '主栏里放一段比父级更长的内容。'
  return '主栏'
}

function formatChild(child: FlankChild): string {
  const parts: string[] = []
  if (typeof child.visible === 'boolean') parts.push(`visible: ${child.visible}`)
  if (child.animate !== undefined) parts.push(`animate: '${child.animate}'`)
  if (typeof child.class === 'string') parts.push(`class: '${child.class}'`)
  if (child.class && typeof child.class === 'object' && !Array.isArray(child.class)) {
    const flags = Object.entries(child.class)
      .filter((entry) => entry[1])
      .map(([name]) => `'${name}': true`)
    parts.push(`class: { ${flags.join(', ')} }`)
  }
  if (child.style && typeof child.style === 'object' && !Array.isArray(child.style)) {
    const decls = Object.entries(child.style)
      .filter((entry) => entry[1] !== undefined)
      .map(([name, value]) => `${name}: '${String(value)}'`)
    parts.push(`style: { ${decls.join(', ')} }`)
  }
  return `{ ${parts.join(', ')} }`
}

function indent(text: string, spaces: number): string {
  const pad = ' '.repeat(spaces)
  return text
    .split('\n')
    .map((line) => (line ? pad + line : line))
    .join('\n')
}

export function snippet(state: PlaygroundState): string {
  const props: string[] = []
  if (state.direction !== 'row') props.push(`direction="${state.direction}"`)
  if (state.transition) props.push(`transition="${state.transition}"`)
  for (const key of regionKeys) {
    const child = childProp(key, state)
    if (child) props.push(`:${key}="${formatChild(child)}"`)
  }
  const open = props.length ? `<FlankLayout\n${props.map((prop) => `  ${prop}`).join('\n')}\n>` : '<FlankLayout>'
  const body: string[] = []
  if (state.start.slot) {
    body.push(`<template #start>\n  ${slotText('start', state.start.content)}\n</template>`)
  }
  if (state.main.slot) {
    const text = slotText('main', state.main.content)
    body.push(state.main.content === 'long' ? `<!-- 预览里还有不换行的宽内容，用来滚主栏 -->\n${text}` : text)
  }
  if (state.end.slot) {
    body.push(`<template #end>\n  ${slotText('end', state.end.content)}\n</template>`)
  }
  const inner = [open, ...body.map((block) => indent(block, 2)), '</FlankLayout>'].join('\n')
  const column = state.direction === 'column' || state.direction === 'column-reverse'
  const narrow = state.frameWidth !== 'full'
  if (!column && !narrow) return `${inner}\n`
  const style: string[] = []
  if (narrow) style.push(`width: ${state.frameWidth}px`)
  if (column) style.push(`height: ${state.frameHeight}px`)
  const comment = column
    ? '<!-- 纵向布局默认 height: 100%，父级要有高度 -->'
    : '<!-- 收窄父级，方便看两侧不收缩、主栏内滚 -->'
  return `${comment}\n<div style="${style.join('; ')}">\n${indent(inner, 2)}\n</div>\n`
}

export function serialize(state: PlaygroundState): string {
  return JSON.stringify({
    direction: state.direction,
    transition: state.transition,
    start: { ...state.start },
    main: { ...state.main },
    end: { ...state.end },
    bindClassStyle: state.bindClassStyle,
    frameHeight: state.frameHeight,
    frameWidth: state.frameWidth,
  })
}

export function applyState(target: PlaygroundState, source: PlaygroundState): void {
  target.direction = source.direction
  target.transition = source.transition
  target.bindClassStyle = source.bindClassStyle
  target.frameHeight = source.frameHeight
  target.frameWidth = source.frameWidth
  for (const key of regionKeys) {
    target[key].slot = source[key].slot
    target[key].visible = source[key].visible
    target[key].content = source[key].content
    target[key].animate = source[key].animate
  }
}

export function regionStatus(state: PlaygroundState, key: RegionKey): string {
  const item = state[key]
  if (item.visible === 'hide') return '不渲染'
  if (!item.slot && item.visible === 'show') return '空节点'
  if (!item.slot) return '无插槽'
  return '渲染'
}
