<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { FlankLayout } from '../../src/index'
import RegionBody from './components/RegionBody.vue'
import {
  activeRegions,
  activeRules,
  applyState,
  childProp,
  contentSizes,
  directionOrigin,
  directions,
  presets,
  regionKeys,
  regionMeta,
  make,
  regionStatus,
  resolvedMotion,
  serialize,
  snippet,
  usesMotion,
  visibleModes,
  type PlaygroundState,
  type RegionKey,
} from './model'
import { transitionCss } from './transition-css'

const state = reactive<PlaygroundState>(make())
const frameEl = ref<HTMLElement | null>(null)
const codeTab = ref<'vue' | 'css'>('vue')
const copied = ref(false)
const sampleOn = ref(true)

const matched = computed(() => presets.find((preset) => serialize(preset.state) === serialize(state)))
const rules = computed(() => activeRules(state))
const children = computed(() => ({
  start: childProp('start', state),
  main: childProp('main', state),
  end: childProp('end', state),
}))
const vueSnippet = computed(() => snippet(state))
const codeText = computed(() => (codeTab.value === 'css' ? transitionCss : vueSnippet.value))
const codeHint = computed(() => {
  if (codeTab.value === 'css') {
    return usesMotion(state)
      ? '这些类名要由页面提供。组件只把名字交给 Transition，样式进了 #flank-playground-transition。'
      : '当前没有用到过渡名。真要动画时，类名仍由页面提供，组件不会注入。'
  }
  return '跟预览同一套 props。纵向或收窄父级时，会带上父级尺寸。'
})
const axisLine = computed(() => {
  const origin = directionOrigin[state.direction]
  const column = state.direction.startsWith('column')
  return `主轴起点在${origin}。${column ? '这一列会吃满父级高度。' : '这一行的高度跟着内容走。'}`
})
const frameLabel = computed(() => {
  const width = state.frameWidth === 'full' ? '满宽' : `${state.frameWidth}px`
  return `${width} × ${state.frameHeight}px`
})
const frameStyle = computed(() => ({
  height: `${state.frameHeight}px`,
  width: state.frameWidth === 'full' ? '100%' : `${state.frameWidth}px`,
}))
const sampleName = computed(() => {
  if (state.transition) return state.transition
  for (const key of regionKeys) {
    const name = resolvedMotion(state, key)
    if (name) return name
  }
  return 'flank-fade'
})
const visualAxis = computed(() => (state.direction.startsWith('column') ? '从上到下' : '从左到右'))
const empty = computed(() => activeRegions(state).length === 0)

interface RegionSnapshot {
  key: RegionKey
  present: boolean
  width: number
  height: number
  top: number
  left: number
  flex: string
  minWidth: string
  minHeight: string
  overflowX: string
  overflowY: string
}

interface LiveSnapshot {
  classes: string[]
  flexDirection: string
  justifyContent: string
  overflowX: string
  overflowY: string
  regions: RegionSnapshot[]
  domOrder: string[]
  visualOrder: string[]
  leaving: string[]
}

function blankRegion(key: RegionKey): RegionSnapshot {
  return {
    key,
    present: false,
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    flex: '—',
    minWidth: '—',
    minHeight: '—',
    overflowX: '—',
    overflowY: '—',
  }
}

const live = ref<LiveSnapshot>({
  classes: [],
  flexDirection: '—',
  justifyContent: '—',
  overflowX: '—',
  overflowY: '—',
  regions: regionKeys.map(blankRegion),
  domOrder: [],
  visualOrder: [],
  leaving: [],
})

let observer: ResizeObserver | undefined

function measure() {
  const root = frameEl.value?.querySelector(':scope > .flank-layout')
  if (!(root instanceof HTMLElement)) return
  const style = getComputedStyle(root)
  const regions = regionKeys.map((key) => {
    const el = root.querySelector(`:scope > .flank-layout__${key}`)
    if (!(el instanceof HTMLElement)) return blankRegion(key)
    const regionStyle = getComputedStyle(el)
    const box = el.getBoundingClientRect()
    return {
      key,
      present: true,
      width: el.offsetWidth,
      height: el.offsetHeight,
      top: box.top,
      left: box.left,
      flex: regionStyle.flex,
      minWidth: regionStyle.minWidth,
      minHeight: regionStyle.minHeight,
      overflowX: regionStyle.overflowX,
      overflowY: regionStyle.overflowY,
    }
  })
  const present = regions.filter((region) => region.present)
  const vertical = style.flexDirection.startsWith('column')
  const visual = [...present].sort((a, b) => {
    const delta = vertical ? a.top - b.top : a.left - b.left
    return Math.abs(delta) > 1 ? delta : 0
  })
  const domOrder = present.map((region) => region.key)
  const logical = new Set(activeRegions(state))
  live.value = {
    classes: [...root.classList],
    flexDirection: style.flexDirection,
    justifyContent: style.justifyContent,
    overflowX: style.overflowX,
    overflowY: style.overflowY,
    regions,
    domOrder,
    visualOrder: visual.map((region) => region.key),
    leaving: domOrder.filter((key) => !logical.has(key)),
  }
}

function bindObserver() {
  observer?.disconnect()
  const frame = frameEl.value
  if (!frame) return
  observer = new ResizeObserver(() => measure())
  observer.observe(frame)
  const layout = frame.querySelector(':scope > .flank-layout')
  if (layout) observer.observe(layout)
}

onMounted(async () => {
  await nextTick()
  bindObserver()
  measure()
})

watch(
  () => serialize(state),
  async () => {
    await nextTick()
    bindObserver()
    measure()
    window.setTimeout(measure, 360)
  },
)

watch(codeText, () => {
  copied.value = false
})

onBeforeUnmount(() => observer?.disconnect())

function selectPreset(next: PlaygroundState) {
  applyState(state, next)
}

function motionLine(key: RegionKey): string {
  const mode = state[key].animate
  const name = resolvedMotion(state, key)
  if (mode === 'off') return '无，本区域关闭'
  if (!name) return '无'
  if (mode === 'inherit') return `${name}，跟随根`
  return `${name}，覆盖根`
}

function orderText(keys: string[]): string {
  return keys.length ? keys.join(' → ') : '无'
}

async function playSample() {
  sampleOn.value = false
  await nextTick()
  await new Promise((resolve) => window.setTimeout(resolve, 40))
  sampleOn.value = true
}

async function copyActive() {
  try {
    await navigator.clipboard.writeText(codeText.value)
    copied.value = true
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <div class="app">
    <header class="top">
      <div>
        <p class="eyebrow">vue-flank-layout</p>
        <h1>Playground</h1>
      </div>
      <p class="lede">一条主轴上的 start / main / end。主栏吃掉剩余空间，两侧按内容收缩。</p>
    </header>

    <div class="preset-bar">
      <div class="presets" role="group" aria-label="预设">
        <button
          v-for="preset in presets"
          :key="preset.id"
          type="button"
          :data-preset="preset.id"
          :aria-pressed="matched?.id === preset.id"
          @click="selectPreset(preset.state)"
        >
          {{ preset.label }}
        </button>
      </div>
      <p class="summary">{{ matched?.summary ?? '当前是自定义组合。测量和代码跟着控制走。' }}</p>
    </div>

    <div class="workspace">
      <aside class="rail">
        <section class="group">
          <h2>主轴</h2>
          <div class="dirs" role="group" aria-label="主轴方向">
            <button
              v-for="direction in directions"
              :key="direction"
              type="button"
              :data-direction="direction"
              :aria-pressed="state.direction === direction"
              @click="state.direction = direction"
            >
              <span class="mono">{{ direction }}</span>
              <span>起点在{{ directionOrigin[direction] }}</span>
            </button>
          </div>
        </section>

        <section class="group">
          <h2>区域</h2>
          <p class="hint">不传插槽就不渲染。写了 visible，就不再看插槽在不在。两侧变长时不收缩，主栏变长时在栏内滚动。</p>
          <article v-for="key in regionKeys" :key="key" class="region">
            <header>
              <label class="check">
                <input v-model="state[key].slot" type="checkbox" />
                <span>{{ regionMeta[key].title }} <code>{{ regionMeta[key].slot }}</code></span>
              </label>
              <span class="status" :data-status="regionStatus(state, key)">{{ regionStatus(state, key) }}</span>
            </header>
            <div class="field">
              <span>内容</span>
              <div class="seg" role="group" :aria-label="`${regionMeta[key].title}内容`">
                <button
                  v-for="option in contentSizes"
                  :key="option.id"
                  type="button"
                  :aria-pressed="state[key].content === option.id"
                  @click="state[key].content = option.id"
                >
                  {{ option.label }}
                </button>
              </div>
            </div>
            <div class="field">
              <span>显隐</span>
              <div class="seg" role="group" :aria-label="`${regionMeta[key].title}显隐`">
                <button
                  v-for="option in visibleModes"
                  :key="option.id"
                  type="button"
                  :aria-pressed="state[key].visible === option.id"
                  @click="state[key].visible = option.id"
                >
                  {{ option.label }}
                </button>
              </div>
            </div>
            <div class="field">
              <span>动画</span>
              <select v-model="state[key].animate" :aria-label="`${regionMeta[key].title}动画`">
                <option value="inherit">跟随根</option>
                <option value="flank-fade">淡入</option>
                <option value="flank-slide">滑入</option>
                <option value="off">关闭</option>
              </select>
            </div>
          </article>
        </section>

        <section class="group">
          <h2>过渡</h2>
          <p class="hint">根上的 transition 作用到各栏。某一栏的 animate 可以换名字，或写成空字符串关掉。</p>
          <div class="seg" role="group" aria-label="根过渡">
            <button type="button" :aria-pressed="state.transition === ''" @click="state.transition = ''">无</button>
            <button type="button" :aria-pressed="state.transition === 'flank-fade'" @click="state.transition = 'flank-fade'">
              淡入
            </button>
            <button type="button" :aria-pressed="state.transition === 'flank-slide'" @click="state.transition = 'flank-slide'">
              滑入
            </button>
          </div>
          <ul class="resolve">
            <li v-for="key in regionKeys" :key="key">
              <code>{{ key }}</code>
              <span>{{ motionLine(key) }}</span>
            </li>
          </ul>
          <div class="sample">
            <button type="button" @click="playSample">播放 {{ sampleName }}</button>
            <Transition :name="sampleName">
              <span v-if="sampleOn" :key="sampleName" class="sample-chip">试样</span>
            </Transition>
          </div>
          <p class="hint">试样确认页面里的过渡 CSS。布局里把一栏勾掉再勾上，走的是同一套名字。</p>
        </section>

        <section class="group">
          <h2>父级</h2>
          <p class="hint">纵向布局的高度是 100%。父级没有高度时，列会塌掉。横向不吃这个高度。</p>
          <label class="slider">
            <span>高度 {{ state.frameHeight }}px</span>
            <input v-model.number="state.frameHeight" type="range" min="200" max="640" step="20" />
          </label>
          <div class="seg" role="group" aria-label="父级宽度">
            <button type="button" :aria-pressed="state.frameWidth === 'full'" @click="state.frameWidth = 'full'">满宽</button>
            <button type="button" :aria-pressed="state.frameWidth === '640'" @click="state.frameWidth = '640'">640</button>
            <button type="button" :aria-pressed="state.frameWidth === '420'" @click="state.frameWidth = '420'">420</button>
          </div>
        </section>

        <section class="group">
          <h2>class / style</h2>
          <label class="check">
            <input v-model="state.bindClassStyle" type="checkbox" />
            <span>写到 main 和 end 上</span>
          </label>
          <p class="hint">main 加 class 和内描边，end 加对象形式的 class 与 min-width。颜色本身不是组件带的。</p>
        </section>
      </aside>

      <div class="canvas">
        <div class="stage-meta">
          <p>{{ axisLine }}</p>
          <p class="mono">父级 {{ frameLabel }}</p>
        </div>
        <div class="stage-well">
          <div ref="frameEl" class="stage-frame" :style="frameStyle">
            <FlankLayout
              :direction="state.direction"
              :transition="state.transition || undefined"
              :start="children.start"
              :main="children.main"
              :end="children.end"
            >
              <template v-if="state.start.slot" #start>
                <RegionBody region="start" :size="state.start.content" />
              </template>
              <template v-if="state.main.slot" #default>
                <RegionBody region="main" :size="state.main.content" />
              </template>
              <template v-if="state.end.slot" #end>
                <RegionBody region="end" :size="state.end.content" />
              </template>
            </FlankLayout>
            <p v-if="empty" class="frame-empty">没有区域</p>
          </div>
        </div>

        <div class="detail">
          <section class="panel">
            <header class="panel-head">
              <h2>实测</h2>
            </header>
            <ul class="rules">
              <li v-for="rule in rules" :key="rule">{{ rule }}</li>
            </ul>
            <ul class="chips">
              <li v-for="name in live.classes" :key="name">{{ name }}</li>
            </ul>
            <p class="computed">
              flex-direction: {{ live.flexDirection }}
              <span>·</span>
              justify-content: {{ live.justifyContent }}
              <span>·</span>
              overflow: {{ live.overflowX }} / {{ live.overflowY }}
            </p>
            <p class="hint">
              DOM {{ orderText(live.domOrder) }} · 视觉{{ visualAxis }} {{ orderText(live.visualOrder) }}
            </p>
            <p v-if="live.leaving.length" class="hint">{{ live.leaving.join('、') }} 正在离开，节点还会留一会儿。</p>
            <table class="measure">
              <thead>
                <tr>
                  <th>区域</th>
                  <th>尺寸</th>
                  <th>flex</th>
                  <th>min 宽 / 高</th>
                  <th>overflow 横 / 纵</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="region in live.regions" :key="region.key">
                  <th>{{ region.key }}</th>
                  <td>{{ region.present ? `${region.width}×${region.height}` : '—' }}</td>
                  <td>{{ region.flex }}</td>
                  <td>{{ region.present ? `${region.minWidth} / ${region.minHeight}` : '—' }}</td>
                  <td>{{ region.present ? `${region.overflowX} / ${region.overflowY}` : '—' }}</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section class="panel">
            <header class="panel-head">
              <div class="seg" role="group" aria-label="代码">
                <button type="button" :aria-pressed="codeTab === 'vue'" @click="codeTab = 'vue'">组件</button>
                <button type="button" :aria-pressed="codeTab === 'css'" @click="codeTab = 'css'">过渡 CSS</button>
              </div>
              <button type="button" class="ghost" @click="copyActive">{{ copied ? '已复制' : '复制' }}</button>
            </header>
            <p class="hint">{{ codeHint }}</p>
            <pre class="code">{{ codeText }}</pre>
          </section>
        </div>
      </div>
    </div>
  </div>
</template>
