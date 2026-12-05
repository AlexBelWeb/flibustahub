<script setup lang="ts">
import HomeHeroSkeleton from '@/components/catalog/HomeHeroSkeleton.vue'
import RevealAfter from '@/components/RevealAfter.vue'
import { markOpeningShown } from '@/lib/skeleton-handoff'
import { Skeleton } from '@/components/ui/skeleton'

defineProps<{
  text: string
}>()
</script>

<template>
  <div class="h-full" aria-busy="true">
    <RevealAfter @shown="markOpeningShown">
      <div class="flex h-full">
        <div class="flex w-56 shrink-0 flex-col gap-2 border-r border-border p-3">
          <Skeleton class="h-8" />
          <Skeleton v-for="n in 6" :key="n" class="h-8" />
        </div>
        <div class="grid min-w-0 flex-1 content-start gap-4 p-6">
          <p>{{ text }}</p>
          <Skeleton class="h-10 w-64" />
          <HomeHeroSkeleton />
          <div class="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
            <Skeleton v-for="n in 4" :key="n" class="h-28 rounded-xl" />
          </div>
        </div>
      </div>
    </RevealAfter>
  </div>
</template>
