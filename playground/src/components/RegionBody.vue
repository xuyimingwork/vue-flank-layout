<script setup lang="ts">
import { computed } from 'vue'
import type { ContentSize, RegionKey } from '../model'

const props = defineProps<{
  region: RegionKey
  size: ContentSize
}>()

const tokens = computed(() => {
  if (props.size !== 'medium') return null
  if (props.region === 'start') return ['导航', '文档', '示例']
  if (props.region === 'end') return ['保存', '发布']
  return null
})

const lines = computed(() => {
  if (tokens.value) return []
  if (props.region === 'start') {
    if (props.size === 'long') return ['文件 编辑 选择 查看 转到 运行 终端 窗口 帮助 设置 账户 扩展']
    return ['开始']
  }
  if (props.region === 'end') {
    if (props.size === 'long') return ['草稿 已保存 主分支 无诊断 延迟 12ms']
    return ['结束']
  }
  if (props.size === 'medium') return ['主栏占据剩下的空间，两侧按内容收缩。']
  if (props.size === 'long') {
    return [
      '主栏可以比父级更长。',
      '它的最小尺寸是 0，所以在自己内部滚动。',
      '两侧不收缩，页头和页尾还留在原位。',
      '把父级再压矮一点，滚动区域会跟着变矮。',
      '横向时同一条规则落在宽度上。',
      '默认的 min-size: auto 做不到这件事。',
      '下面继续堆内容，好把滚动条露出来。',
      '再留一行，避免刚好卡在边缘。',
    ]
  }
  return ['主栏']
})

const wide = '这一行不换行，用来在主栏里产生横向滚动。两侧仍然按自己的内容占位。'.repeat(6)
</script>

<template>
  <div class="pane" :class="{ 'pane--nowrap': region !== 'main' && size === 'long' }">
    <p class="kicker">{{ region }}</p>
    <p v-if="region === 'main' && size === 'long'" class="pane-wide">{{ wide }}</p>
    <div v-if="tokens" class="tokens">
      <span v-for="token in tokens" :key="token" class="token">{{ token }}</span>
    </div>
    <p v-for="(line, index) in lines" :key="index" class="pane-line">{{ line }}</p>
  </div>
</template>
