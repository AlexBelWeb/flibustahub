<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import HomeCarouselSkeleton from '@/components/catalog/HomeCarouselSkeleton.vue'
import HomeHeroSkeleton from '@/components/catalog/HomeHeroSkeleton.vue'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

const { t } = useI18n()
</script>

<template>
  <div class="grid min-w-0 gap-6 pb-12">
    <HomeHeroSkeleton />

    <section class="grid min-w-0 gap-4 sm:grid-cols-2 md:grid-cols-4">
      <Card v-for="n in 3" :key="n" class="p-6 backdrop-panel" aria-hidden="true">
        <p class="relative text-sm">
          <span class="invisible">&nbsp;</span>
          <Skeleton class="absolute inset-y-0 left-0 w-24" />
        </p>
        <p class="relative mt-2 text-hero font-semibold tabular-nums">
          <span class="invisible">&nbsp;</span>
          <Skeleton class="absolute inset-y-0 left-0 w-20" />
        </p>
      </Card>
      <Card class="min-w-0 p-6 backdrop-panel" aria-hidden="true">
        <p class="relative text-sm">
          <span class="invisible">&nbsp;</span>
          <Skeleton class="absolute inset-y-0 left-0 w-28" />
        </p>
        <div class="mt-2 grid gap-2">
          <p class="relative text-section leading-none font-semibold">
            <span class="invisible">&nbsp;</span>
            <Skeleton class="absolute inset-y-0 left-0 w-24" />
          </p>
          <p class="relative text-section leading-none font-semibold">
            <span class="invisible">&nbsp;</span>
            <Skeleton class="absolute inset-y-0 left-0 w-32" />
          </p>
        </div>
      </Card>
    </section>

    <section class="min-w-0" aria-hidden="true">
      <div class="flex min-w-0 items-center gap-4">
        <div class="size-8 shrink-0" />
        <div class="flex min-w-0 flex-1 gap-2 overflow-hidden">
          <Skeleton v-for="n in 8" :key="n" class="h-6 w-24 shrink-0 rounded-full" />
        </div>
        <div class="size-8 shrink-0" />
      </div>
    </section>

    <section class="grid min-w-0 gap-4">
      <div class="flex flex-wrap items-baseline justify-between gap-3">
        <h2 class="type-section">{{ t('home.newArrivals') }}</h2>
        <span class="text-sm" aria-hidden="true">{{ t('home.allArrivals') }}</span>
      </div>
      <HomeCarouselSkeleton />
    </section>

    <section class="grid min-w-0 gap-4">
      <div class="flex flex-wrap items-baseline justify-between gap-3">
        <h2 class="type-section">{{ t('home.myRatings') }}</h2>
        <span class="text-sm" aria-hidden="true">{{ t('home.allRated') }}</span>
      </div>
      <HomeCarouselSkeleton />
    </section>
  </div>
</template>
