<script setup lang="ts">
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
</script>

<template>
  <Card class="relative overflow-hidden p-3 sm:p-4 backdrop-panel" aria-hidden="true">
    <div class="relative flex min-w-0 items-center gap-4">
      <Skeleton class="aspect-[2/3] h-28 shrink-0 rounded-xl sm:h-32" />
      <div class="grid min-w-0 flex-1 gap-1.5">
        <p class="relative text-sm">
          <span class="invisible">&nbsp;</span>
          <Skeleton class="absolute inset-y-0 left-0 w-24" />
        </p>
        <h2 class="type-hero relative">
          <span class="invisible">&nbsp;</span>
          <Skeleton class="absolute inset-y-0 left-0 w-2/3" />
        </h2>
        <p class="relative">
          <span class="invisible">&nbsp;</span>
          <Skeleton class="absolute inset-y-0 left-0 w-1/3" />
        </p>
        <p class="relative text-sm">
          <span class="invisible">&nbsp;</span>
          <Skeleton class="absolute inset-y-0 left-0 w-1/2" />
        </p>
        <div class="mt-1 flex flex-wrap items-center gap-2">
          <Skeleton class="h-9 w-28 rounded-lg" />
        </div>
      </div>
    </div>
  </Card>
</template>
