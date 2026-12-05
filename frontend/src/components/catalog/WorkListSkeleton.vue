<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { Skeleton } from '@/components/ui/skeleton'
import { tileLanes } from '@/lib/tile-lanes'
import type { CatalogView } from '@/types/catalog'

const props = defineProps<{
  view: CatalogView
}>()

const root = ref<HTMLElement | null>(null)
const lanes = ref(2)
let observer: ResizeObserver | null = null

function measure() {
  const el = root.value
  if (!el) {
    return
  }
  lanes.value = tileLanes(el.clientWidth)
}

function bind() {
  observer?.disconnect()
  observer = null
  if (props.view !== 'tile') {
    return
  }
  const el = root.value
  if (!el) {
    return
  }
  measure()
  observer = new ResizeObserver(() => {
    measure()
  })
  observer.observe(el)
}

onMounted(() => {
  bind()
})

onUnmounted(() => {
  observer?.disconnect()
})

watch(
  () => props.view,
  () => {
    void nextTick(bind)
  },
)
</script>

<template>
  <div
    v-if="view === 'tile'"
    ref="root"
    class="grid scroll-stable overflow-y-auto"
    :style="{ gridTemplateColumns: `repeat(${lanes}, minmax(0, 1fr))` }"
  >
    <div v-for="n in lanes * 2" :key="n" class="flex h-full p-2">
      <div class="grid min-w-0 w-full flex-1 gap-2">
        <Skeleton class="aspect-[2/3] w-full rounded-xl" />
        <Skeleton class="h-4 w-4/5" />
        <Skeleton class="h-3 w-1/2" />
      </div>
    </div>
  </div>
  <div v-else>
    <div class="border-b border-border px-2 py-2 text-xs" aria-hidden="true">&nbsp;</div>
    <div
      v-for="n in 8"
      :key="n"
      class="grid h-14 grid-cols-[2.5rem_minmax(0,1fr)_5rem] items-center gap-3 border-b border-border px-2"
    >
      <Skeleton class="size-10 rounded-md" />
      <Skeleton class="h-4 w-1/2" />
      <Skeleton class="h-4 w-12 justify-self-end" />
    </div>
  </div>
</template>
