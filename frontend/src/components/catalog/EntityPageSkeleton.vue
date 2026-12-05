<script setup lang="ts">
import WorkListSkeleton from '@/components/catalog/WorkListSkeleton.vue'
import { Skeleton } from '@/components/ui/skeleton'
import type { CatalogView } from '@/types/catalog'

defineProps<{
  view: CatalogView
}>()
</script>

<template>
  <div>
    <header class="mb-4 grid gap-2">
      <Skeleton class="h-4 w-16" />
      <Skeleton class="h-9 w-1/3 max-w-xs" />
      <Skeleton class="h-4 w-24" />
    </header>
    <WorkListSkeleton :view="view" />
  </div>
</template>
