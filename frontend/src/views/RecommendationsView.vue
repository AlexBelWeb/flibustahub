<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import StatusNote from '@/components/StatusNote.vue'

const { t } = useI18n()
</script>

<template>
  <div
    class="scroll-stable mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col justify-center overflow-auto px-6 py-10"
  >
    <div class="elevate rounded-2xl bg-card p-8">
      <h1 class="type-page">{{ t('recommendations.title') }}</h1>
      <StatusNote class="mt-6" :text="t('recommendations.emptyTitle')" />
    </div>
  </div>
</template>
