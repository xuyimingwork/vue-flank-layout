# 测试

和 vue-layerx 一样，分成源码单测和「按安装包消费 dist」的集成门禁。集成测试不把包 alias 回 `src/`。

| 层级 | 位置 | 跑在 |
| --- | --- | --- |
| 单测 | `src/**/__test__/*.test.ts` | 仓库根的 Vue 3，直接打源码 |
| 集成 Vue 3 | `tests-vue3/` | 该包自己的 `vue@3`，import **dist**；`vue-demi` 指到 `lib/v3` |
| 集成 Vue 2.7 | `tests-vue2/` | 该包自己的 `vue@2.7`，import **dist**；`vitest` 把 `vue` 指到 `vue.runtime.esm.js`，把 `vue-demi` 指到 `lib/v2.7` |

`tests-vue2` 和 `tests-vue3` 是独立 workspace，各自声明 `vue` 和 `vue-flank-layout: workspace:*`。不要在两边共用会 import 本库的 fixture：一边是 Vue 3 的 `h(props, slots)`，一边是 Vue 2.7 的 `{ props, scopedSlots }`。

根单测把 `vue-demi` 指到 `lib/v3`。集成测试分别指到 `lib/v3` 和 `lib/v2.7`。这两份文件不会被 postinstall 改写，Vue 2 和 Vue 3 可以并行跑。

```bash
pnpm test:unit                  # vitest 单测 + tsc
pnpm build
pnpm test:integration:vue3      # tests-vue3 → dist
pnpm test:integration:vue2      # tests-vue2 → dist
pnpm test:integration:all       # 先 build，再并行 vue3 + vue2
```

`test:integration:all` 才是发布前的跨版本门禁。单独跑某个集成包之前需要已经构建过，否则 `exports` 指向的 `dist` 不存在。

Vue 2.7 用例是公开行为的关键路径（三栏、`visible`、方向、attrs / 事件、`Vue.use`），不追求和 Vue 3 单测逐条对齐。类型用例在 `tests-vue3/typecheck` 与 `tests-vue2/typecheck`，对着发布的 `.d.ts` 做检查。

用例描述用 **should … when …**。
