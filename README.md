# vue-flank-layout

`FlankLayout` 是 [vue-mobius](https://github.com/JCheng-Haixin/vue-mobius) `Flex` 的可独立安装版本：一条主轴上的 **start / main / end** 三栏布局，主栏吃掉剩余空间，两侧按内容收缩。同一份构建同时支持 **Vue 2.7** 和 **Vue 3**，运行时通过 [vue-demi](https://github.com/vueuse/vue-demi) 接到当前安装的 Vue。

```ts
import { FlankLayout } from 'vue-flank-layout'
```

样式在组件首次 setup 时注入，不需要再引一份 CSS。服务端没有 `document` 时可以自己输出 `flankLayoutCss`。

## 安装

```bash
pnpm add vue-flank-layout
```

同伴依赖：`vue@^2.7.0 || ^3.3.0`。`vue-demi` 会一起装上，安装时按这份 Vue 切到 2.7 或 3 的入口。

## 用法

```vue
<script setup>
import { FlankLayout } from 'vue-flank-layout'
</script>

<template>
  <FlankLayout>
    <template #start>左</template>
    中
    <template #end>右</template>
  </FlankLayout>

  <FlankLayout direction="column" style="height: 240px">
    <template #start>上</template>
    <template #end>下</template>
  </FlankLayout>
</template>
```

Vue 2.7：

```js
import Vue from 'vue'
import { FlankLayout } from 'vue-flank-layout'

Vue.use(FlankLayout)
```

Vue 3：`app.use(FlankLayout)`。

## 插槽

| 插槽 | 区域 |
| --- | --- |
| `start` | 主轴起点 |
| 默认插槽 | 主区域 `main` |
| `end` | 主轴终点 |

没有对应插槽时，该区域不渲染。`start` / `main` / `end` 上如果写了 `visible`，则以 `visible` 为准，不再看插槽是否存在。

## Props

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `direction` | `'row' \| 'row-reverse' \| 'column' \| 'column-reverse'` | `'row'` | 主轴方向 |
| `transition` | `string` | — | 区域的 `<Transition>` name。不传则不包过渡，样式由使用者提供 |
| `start` / `main` / `end` | `{ visible?: boolean, style?: Style, class?: Class, animate?: string }` | — | 区域配置。`animate` 是该区域自己的过渡名，会覆盖根上的 `transition` |

区域默认直接渲染。传入 `transition` 或某个区域的 `animate` 时，组件只把这个名字交给 `<Transition>`，不注入过渡样式。只想让部分区域动画时，把名字写在那些区域的 `animate` 上。

只剩 `end` 时靠向主轴末端（`justify-content: flex-end`）。只有 `start` 和 `end` 时两端对齐（`space-between`）。

根节点类名是 `flank-layout`（Flex 里对应的块是 `mo-flex`）。修饰类例如 `flank-layout--column`、`flank-layout--children-start-end`。区域类名是 `flank-layout__start`、`flank-layout__main`、`flank-layout__end`。

纵向布局和 Flex 一样默认 `height: 100%`，父级需要有高度。

## Playground

```bash
pnpm playground
```

本地页面按组件的实际规则排开：主轴方向、插槽和 `visible`、只剩末端、只有两侧、纵向父级高度、主栏滚动，以及调用方自己提供的过渡样式。

## 脚本

```bash
pnpm playground                # 交互页面（Vite，Vue 3）
pnpm test:unit                 # 源码单测（Vue 3）+ tsc
pnpm test:integration:all      # 构建后并行跑 Vue 3 与 Vue 2.7 的 dist 门禁
```

跨版本测试的目录和约定见 [TESTING.md](./TESTING.md)。构建需要 Node 22（`tsdown`）。
