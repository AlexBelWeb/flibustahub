<script setup lang="ts">
import { Skeleton } from '@/components/ui/skeleton'
</script>

<template>
  <div class="relative flex w-full min-w-0 items-center gap-4" aria-hidden="true">
    <div class="size-8 shrink-0" />
    <div class="w-full min-w-0 overflow-hidden">
      <div class="-ml-4 flex w-auto min-w-0 flex-1 py-6">
        <div
          v-for="n in 6"
          :key="n"
          class="flex min-w-0 shrink-0 grow-0 basis-1/2 pl-4 sm:basis-1/3 md:basis-1/4 lg:basis-1/6"
        >
          <article
            class="elevate relative flex h-full min-w-0 w-full flex-1 flex-col overflow-hidden rounded-xl bg-card"
          >
            <div class="flex min-h-0 min-w-0 flex-1 flex-col">
              <Skeleton class="aspect-[2/3] w-full rounded-none" />
              <div class="grid gap-1 p-3">
                <p class="text-sm leading-5 font-medium" aria-hidden="true">
                  <span class="invisible block">&nbsp;</span>
                  <span class="invisible block">&nbsp;</span>
                </p>
                <p class="truncate text-xs leading-4" aria-hidden="true">
                  <span class="invisible">&nbsp;</span>
                </p>
                <p class="truncate text-xs leading-4" aria-hidden="true">
                  <span class="invisible">&nbsp;</span>
                </p>
                <div class="flex flex-wrap items-center gap-1" />
              </div>
            </div>
            <div class="px-3 pb-3">
              <Skeleton class="size-8 rounded-lg" />
            </div>
          </article>
        </div>
      </div>
    </div>
    <div class="size-8 shrink-0" />
  </div>
</template>
