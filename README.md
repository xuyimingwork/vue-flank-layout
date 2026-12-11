# vue-flank-layout

`FlankLayout` 在一条主轴上排 **start / main / end** 三栏。主栏吃掉剩余空间，两侧按内容收缩、不压缩。同一份构建同时支持 **Vue 2.7** 和 **Vue 3**，运行时通过 [vue-demi](https://github.com/vueuse/vue-demi) 接到当前安装的 Vue。

```ts
import { FlankLayout } from 'vue-flank-layout'
```

样式在组件首次 setup 时注入到 `document.head`（`<style id="vue-flank-layout">`），不需要再引一份 CSS。服务端没有 `document`，不会注入；客户端首次挂载时再写入。DOM 上的类名在服务端就会带上。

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

全局注册：

```js
// Vue 2.7
import Vue from 'vue'
import { FlankLayout } from 'vue-flank-layout'

Vue.use(FlankLayout)

// Vue 3
import { createApp } from 'vue'
import { FlankLayout } from 'vue-flank-layout'

createApp(App).use(FlankLayout)
```

写在根节点上的 `class`、`style`、属性会落到根 `div`。原生事件同样落在根上。

## 插槽

| 插槽 | 区域 |
| --- | --- |
| `start` | 主轴起点 |
| 默认插槽 | 主区域 `main` |
| `end` | 主轴终点 |

DOM 顺序固定是 start、main、end。`row-reverse` / `column-reverse` 只把主轴起点换到对面，不改 DOM 顺序。

没有对应插槽时，该区域不渲染。区域配置上如果写了 `visible`，则以 `visible` 为准：`false` 藏起已有插槽，`true` 在没有插槽时留下一个空节点。

## Props

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `direction` | `'row' \| 'row-reverse' \| 'column' \| 'column-reverse'` | `'row'` | 主轴方向 |
| `start` / `main` / `end` | `FlankLayoutItem` | — | 区域配置 |

`FlankLayoutItem`：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `visible` | `boolean` | 有值时盖过插槽是否存在 |
| `class` | `string \| Record<string, boolean> \| Array<...>` | 加到该区域节点上，和 `flank-layout__*` 并存 |
| `style` | `string \| Record<string, string \| number> \| Array<...>` | 写到该区域节点上 |

```vue
<FlankLayout
  :main="{ class: 'pane', style: { minWidth: '0' } }"
  :end="{ class: { boxed: true }, style: 'min-width: 8rem' }"
>
  <template #end>操作</template>
</FlankLayout>
```

## 布局

根节点是 `display: flex`，`box-sizing: border-box`。

| 区域 | 规则 |
| --- | --- |
| `main` | `flex: auto`，吃掉剩余空间 |
| `start` / `end` | `flex-shrink: 0`，按内容收缩，不压缩 |

横向（`row` / `row-reverse`）默认 `width: 100%`，横向溢出在根和主栏内滚动。主栏 `min-width: 0`，长内容不会把两侧撑出容器。

纵向（`column` / `column-reverse`）默认 `height: 100%`，纵向溢出在根和主栏内滚动。主栏 `min-height: 0`。父级需要有高度，否则列会塌掉。

可见区域决定根上的对齐类：

| 可见区域 | 类名 | 对齐 |
| --- | --- | --- |
| 只有 `end` | `flank-layout--children-end` | `justify-content: flex-end`，靠向主轴末端 |
| 只有 `start` 和 `end` | `flank-layout--children-start-end` | `justify-content: space-between`，两端对齐 |
| 其他组合 | `flank-layout--children-<按 DOM 顺序用 - 连接>` | 默认靠主轴起点 |
| 都没有 | 无 `--children-*` | 空根节点 |

## 类名

| 节点 | 类名 |
| --- | --- |
| 根 | `flank-layout`，以及 `flank-layout--row` 这类方向修饰 |
| 起点 | `flank-layout__start` |
| 主栏 | `flank-layout__main` |
| 终点 | `flank-layout__end` |

## Playground

```bash
pnpm playground
```

本地页面按组件的实际规则排开：主轴方向、插槽和 `visible`、只剩末端、只有两侧、纵向父级高度、主栏滚动、区域上的 `class` / `style`。

## 脚本

```bash
pnpm playground                # 交互页面（Vite，Vue 3）
pnpm test:unit                 # 源码单测（Vue 3）+ tsc
pnpm test:integration:all      # 构建后并行跑 Vue 3 与 Vue 2.7 的 dist 门禁
```

跨版本测试的目录和约定见 [TESTING.md](./TESTING.md)。构建需要 Node 22（`tsdown`）。
