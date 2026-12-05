<script setup lang="ts">
import { computed, onMounted, onUnmounted, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import AppToaster from '@/components/AppToaster.vue'
import DatabaseUpdating from '@/components/DatabaseUpdating.vue'
import OpeningScreen from '@/components/OpeningScreen.vue'
import StatusNote from '@/components/StatusNote.vue'
import ImportModal from '@/components/import/ImportModal.vue'
import MaintenanceCloseDialog from '@/components/settings/MaintenanceCloseDialog.vue'
import AppLayout from '@/components/layout/AppLayout.vue'
import StartupBlock from '@/components/StartupBlock.vue'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { TooltipProvider } from '@/components/ui/tooltip'
import { finishOpening } from '@/lib/skeleton-handoff'
import { useAppStore } from '@/stores/app'
import { useCoversStore } from '@/stores/covers'
import { useImportStore } from '@/stores/import'
import { useMaintenanceStore } from '@/stores/maintenance'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const route = useRoute()
// Temporary gate for the palette preview. Remove it with that route.
const palettePreview = computed(() => route.name === 'palettePreview')
const app = useAppStore()
const imp = useImportStore()
const covers = useCoversStore()
const maint = useMaintenanceStore()

// One instance for both startup phases. Two v-if branches remount RevealAfter
// and blank the shell for its delay when loading hands off to the catalog.
const showOpening = computed(() => {
  if (app.loading) {
    return true
  }
  if (app.databaseUpdating && !app.startupError) {
    return false
  }
  if (app.startupError || app.loadError) {
    return false
  }
  return app.catalogOpening || !app.catalogReady
})

watch(
  showOpening,
  (shown, prev) => {
    if (prev && !shown) {
      finishOpening(route.name === 'home')
    }
  },
  { flush: 'sync' },
)

function onWindowAway() {
  void window.go.handlers.App.WindowAway()
}

function onWindowBack() {
  void window.go.handlers.App.WindowBack()
}

function onVisibility() {
  if (document.visibilityState === 'hidden') {
    onWindowAway()
    return
  }
  onWindowBack()
}

onMounted(() => {
  imp.listen()
  covers.listen()
  maint.listen()
  window.addEventListener('blur', onWindowAway)
  window.addEventListener('focus', onWindowBack)
  document.addEventListener('visibilitychange', onVisibility)
})

onUnmounted(() => {
  window.removeEventListener('blur', onWindowAway)
  window.removeEventListener('focus', onWindowBack)
  document.removeEventListener('visibilitychange', onVisibility)
})
</script>

<template>
  <TooltipProvider>
    <div v-if="palettePreview" class="h-screen overflow-hidden">
      <RouterView />
    </div>
    <div v-else class="flex h-screen flex-col overflow-hidden bg-background text-foreground">
      <OpeningScreen
        v-if="showOpening"
        :text="app.loading ? t('common.loading') : t('common.openingCatalog')"
      />
      <DatabaseUpdating v-else-if="app.databaseUpdating && !app.startupError" />
      <StartupBlock v-else-if="app.startupError" />
      <div
        v-else-if="app.loadError"
        class="mx-auto flex h-full max-w-xl flex-col justify-center px-6"
      >
        <Card class="p-8">
          <StatusNote tone="error" :text="t('errors.internal')">
            <Button @click="app.load()">{{ t('common.retry') }}</Button>
          </StatusNote>
        </Card>
      </div>
      <template v-else>
        <div class="flex min-h-0 flex-1 flex-col overflow-hidden">
          <AppLayout />
        </div>
        <ImportModal />
        <MaintenanceCloseDialog />
        <AppToaster />
      </template>
    </div>
  </TooltipProvider>
</template>
