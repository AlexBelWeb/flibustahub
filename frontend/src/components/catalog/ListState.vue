<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import RevealAfter from '@/components/RevealAfter.vue'
import StatusNote from '@/components/StatusNote.vue'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

const props = withDefaults(
  defineProps<{
    status: string
    emptyText: string
    errorText: string
    class?: HTMLAttributes['class']
    revealDelay?: number
  }>(),
  { revealDelay: 150 },
)

const emit = defineEmits<{
  retry: []
}>()
</script>

<template>
  <div :class="cn('flex min-h-0 min-w-0 flex-1 flex-col', props.class)">
    <div v-if="status === 'loading'" aria-busy="true">
      <span class="sr-only">{{ $t('common.loading') }}</span>
      <RevealAfter :delay="revealDelay">
        <slot name="loading">
          <div>
            <div
              v-for="n in 8"
              :key="n"
              class="flex h-14 items-center gap-3 border-b border-border px-2"
            >
              <Skeleton class="h-4 w-1/3" />
              <Skeleton class="ml-auto h-4 w-12" />
            </div>
          </div>
        </slot>
      </RevealAfter>
    </div>
    <div v-else-if="status === 'error'" class="elevate rounded-2xl bg-card p-6">
      <StatusNote tone="error" :text="errorText">
        <Button @click="emit('retry')">{{ $t('common.retry') }}</Button>
      </StatusNote>
    </div>
    <div
      v-else-if="status === 'empty' || status === 'missing'"
      class="elevate rounded-2xl bg-card p-6"
    >
      <StatusNote :text="emptyText">
        <slot name="empty" />
      </StatusNote>
    </div>
    <div v-else class="flex min-h-0 min-w-0 flex-1 flex-col">
      <slot />
    </div>
  </div>
</template>
