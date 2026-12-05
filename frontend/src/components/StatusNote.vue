<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { CircleAlert, Library } from '@lucide/vue'
import { cn } from '@/lib/utils'
import { Empty, EmptyContent, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'

const props = withDefaults(
  defineProps<{
    text: string
    tone?: 'empty' | 'error'
    class?: HTMLAttributes['class']
  }>(),
  { tone: 'empty' },
)
</script>

<template>
  <Empty
    :class="
      cn(
        'flex-none items-start justify-start gap-3 rounded-none border-0 p-0 text-left md:p-0',
        props.class,
      )
    "
  >
    <EmptyHeader class="max-w-none items-start gap-3 text-left">
      <EmptyMedia class="mb-0 bg-transparent">
        <CircleAlert v-if="tone === 'error'" class="size-5 text-destructive" aria-hidden="true" />
        <Library v-else class="size-5 text-muted-foreground" aria-hidden="true" />
      </EmptyMedia>
      <EmptyTitle
        :class="
          cn(
            'text-base font-normal tracking-normal',
            tone === 'error' ? 'text-destructive' : undefined,
          )
        "
      >
        {{ text }}
      </EmptyTitle>
    </EmptyHeader>
    <EmptyContent v-if="$slots.default" class="max-w-none items-start text-base">
      <slot />
    </EmptyContent>
  </Empty>
</template>
