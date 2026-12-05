<script setup lang="ts">
import { onScopeDispose, ref } from 'vue'

const props = withDefaults(
  defineProps<{
    delay?: number
  }>(),
  { delay: 150 },
)

const emit = defineEmits<{
  shown: []
}>()

const shown = ref(false)
let timer = 0

function reveal() {
  shown.value = true
  emit('shown')
}

if (props.delay <= 0) {
  reveal()
} else {
  timer = window.setTimeout(reveal, props.delay)
}

onScopeDispose(() => {
  if (timer) {
    clearTimeout(timer)
  }
})
</script>

<template>
  <slot v-if="shown" />
</template>
