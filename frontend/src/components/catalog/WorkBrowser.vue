<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Funnel, X } from '@lucide/vue'
import EntityFilter from '@/components/catalog/EntityFilter.vue'
import HighlightText from '@/components/catalog/HighlightText.vue'
import ListState from '@/components/catalog/ListState.vue'
import WorkListSkeleton from '@/components/catalog/WorkListSkeleton.vue'
import VirtualWorkList from '@/components/catalog/VirtualWorkList.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { errorMessage } from '@/i18n/errors'
import { formatCount, formatCappedCount } from '@/lib/format'
import { queryFlag, queryId, queryText } from '@/lib/route-query'
import { withWorkQuery } from '@/lib/work-route'
import { useAppStore } from '@/stores/app'
import { useCatalogStore } from '@/stores/catalog'
import { useSearchStore } from '@/stores/search'
import { useUiStore } from '@/stores/ui'
import type { CatalogView } from '@/types/catalog'

const props = defineProps<{
  cacheKey: string
  authorId?: number
  genreId?: number
  seriesId?: number
  seriesOrder?: boolean
  showRandom?: boolean
}>()

const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const app = useAppStore()
const catalog = useCatalogStore()
const search = useSearchStore()
const ui = useUiStore()

const searchInput = ref<{ focus: () => void } | null>(null)
const draft = ref('')
const filtersOpen = ref(false)

const q = computed(() => queryText(route.query.q).trim())
const lang = computed(() => queryText(route.query.lang))
const sort = computed(() => queryText(route.query.sort))
const rated = computed(() => queryFlag(route.query.rated))
const want = computed(() => queryFlag(route.query.want))
const genreFilter = computed(() => props.genreId || queryId(route.query.genre))
const authorFilter = computed(() => props.authorId || queryId(route.query.author))
const seriesFilter = computed(() => props.seriesId || queryId(route.query.series))

const listKey = computed(() =>
  JSON.stringify({
    k: props.cacheKey,
    q: q.value,
    lang: lang.value,
    sort: sort.value,
    rated: rated.value,
    want: want.value,
    genre: genreFilter.value,
    author: authorFilter.value,
    series: seriesFilter.value,
  }),
)

const state = computed(() => catalog.workState(listKey.value))
const searching = computed(() => q.value.length > 0)

function patchQuery(next: Record<string, string | undefined>) {
  const query: Record<string, string> = {}
  const merged = {
    q: q.value,
    lang: lang.value,
    sort: sort.value,
    rated: rated.value ? '1' : '',
    want: want.value ? '1' : '',
    genre: route.query.genre ? String(route.query.genre) : '',
    author: route.query.author ? String(route.query.author) : '',
    series: route.query.series ? String(route.query.series) : '',
    ...next,
  }
  for (const [key, value] of Object.entries(merged)) {
    if (value) {
      query[key] = value
    }
  }
  void router.replace({ query })
}

async function reload() {
  const key = listKey.value
  if (searching.value) {
    await catalog.loadSearch(
      key,
      {
        q: q.value,
        lang: lang.value || undefined,
        genreId: genreFilter.value || undefined,
        authorId: authorFilter.value || undefined,
        seriesId: seriesFilter.value || undefined,
        rated: rated.value || undefined,
        want: want.value || undefined,
      },
      true,
    )
    return
  }
  const nextSort = props.seriesOrder && !sort.value ? 'seriesno' : sort.value || 'title'
  await catalog.loadWorks(
    key,
    {
      sort: nextSort,
      lang: lang.value || undefined,
      genreId: genreFilter.value || undefined,
      authorId: authorFilter.value || undefined,
      seriesId: seriesFilter.value || undefined,
      rated: rated.value || undefined,
      want: want.value || undefined,
    },
    true,
  )
}

function loadMore() {
  const key = listKey.value
  const current = catalog.workState(key)
  if (current.status !== 'ready' || current.exhausted || current.loadingMore) {
    return
  }
  if (searching.value) {
    void catalog.loadSearch(
      key,
      {
        q: q.value,
        lang: lang.value || undefined,
        genreId: genreFilter.value || undefined,
        authorId: authorFilter.value || undefined,
        seriesId: seriesFilter.value || undefined,
        rated: rated.value || undefined,
        want: want.value || undefined,
      },
      false,
    )
    return
  }
  const nextSort = props.seriesOrder && !sort.value ? 'seriesno' : sort.value || 'title'
  void catalog.loadWorks(
    key,
    {
      sort: nextSort,
      lang: lang.value || undefined,
      genreId: genreFilter.value || undefined,
      authorId: authorFilter.value || undefined,
      seriesId: seriesFilter.value || undefined,
      rated: rated.value || undefined,
      want: want.value || undefined,
    },
    false,
  )
}

watch(
  listKey,
  () => {
    const current = catalog.workState(listKey.value)
    if (current.status === 'idle' || current.status === 'error') {
      void reload()
    }
  },
  { immediate: true },
)

watch(
  () => q.value,
  (value) => {
    draft.value = value
  },
  { immediate: true },
)

watch(
  () => ui.searchFocusNonce,
  () => {
    searchInput.value?.focus()
  },
)

let debounceTimer = 0

function onDraftInput(value: string) {
  draft.value = value
  if (!app.searchIndexReady) {
    return
  }
  window.clearTimeout(debounceTimer)
  debounceTimer = window.setTimeout(() => {
    commitSearch(value, false)
  }, 250)
}

function commitSearch(value: string, record: boolean) {
  const next = value.trim()
  if (next === q.value) {
    return
  }
  if (record && next) {
    void search.record(next)
  }
  patchQuery({
    q: next || undefined,
    sort: next && !sort.value ? 'relevance' : sort.value || undefined,
  })
}

function onSearchKey(event: KeyboardEvent) {
  if (event.key === 'Enter') {
    window.clearTimeout(debounceTimer)
    commitSearch(draft.value, true)
  }
}

function setSort(value: string) {
  patchQuery({ sort: value === 'title' && !searching.value ? undefined : value })
}

function setLang(value: string) {
  patchQuery({ lang: value === 'any' ? undefined : value || undefined })
}

function setFilterId(key: 'genre' | 'author' | 'series', id: number) {
  patchQuery({ [key]: id ? String(id) : undefined })
}

function setRated(on: boolean) {
  const next: Record<string, string | undefined> = { rated: on ? '1' : undefined }
  if (!on && (sort.value === 'rating' || sort.value === 'ratedat')) {
    next.sort = undefined
  }
  patchQuery(next)
}

function setWant(on: boolean) {
  const next: Record<string, string | undefined> = { want: on ? '1' : undefined }
  if (!on && sort.value === 'wantat') {
    next.sort = undefined
  }
  patchQuery(next)
}

function clearFilter(key: 'lang' | 'genre' | 'author' | 'series' | 'rated' | 'want') {
  if (key === 'rated') {
    setRated(false)
    return
  }
  if (key === 'want') {
    setWant(false)
    return
  }
  patchQuery({ [key]: undefined })
}

function clearFilters() {
  void router.replace({ query: q.value ? { q: q.value } : {} })
}

async function openRandom() {
  try {
    const work = await catalog.randomWork()
    if (work?.id) {
      void router.push({ query: withWorkQuery(route.query, work.id) })
    }
  } catch (err) {
    void err
  }
}

const foundLabel = computed(() => {
  const n = state.value.totalN
  if (n == null) {
    return ''
  }
  if (state.value.capped) {
    return t('catalog.foundCapped', { n: formatCount(n, locale.value) })
  }
  return t('catalog.found', { n: formatCount(n, locale.value) })
})

const emptyText = computed(() => {
  if (searching.value) {
    return t('list.emptySearch')
  }
  if (
    lang.value ||
    genreFilter.value ||
    authorFilter.value ||
    seriesFilter.value ||
    rated.value ||
    want.value
  ) {
    return t('list.emptyFiltered')
  }
  return t('list.empty')
})

const errorText = computed(() => {
  const err = state.value.error
  if (!err) {
    return t('list.error')
  }
  return errorMessage(err.code, err.params)
})

const hasFilters = computed(() =>
  Boolean(
    lang.value ||
    (!props.genreId && genreFilter.value) ||
    (!props.authorId && authorFilter.value) ||
    (!props.seriesId && seriesFilter.value) ||
    rated.value ||
    want.value,
  ),
)

const authorsOverflow = computed(() => {
  const total = state.value.authorsTotal
  if (!total) {
    return false
  }
  return total.capped || total.n > state.value.authors.length
})

const seriesOverflow = computed(() => {
  const total = state.value.seriesTotal
  if (!total) {
    return false
  }
  return total.capped || total.n > state.value.series.length
})

const showSearchHits = computed(
  () =>
    searching.value &&
    state.value.status === 'ready' &&
    (state.value.authors.length > 0 || state.value.series.length > 0),
)

const sortOptions = computed(() => {
  const items = [
    { value: 'title', label: t('catalog.sortTitle') },
    { value: 'added', label: t('catalog.sortAdded') },
  ]
  if (props.seriesOrder) {
    items.unshift({ value: 'seriesno', label: t('catalog.sortSeries') })
  }
  if (searching.value) {
    items.unshift({ value: 'relevance', label: t('catalog.sortRelevance') })
  }
  if (rated.value) {
    items.push({ value: 'rating', label: t('catalog.sortRating') })
  }
  if (want.value) {
    items.push({ value: 'wantat', label: t('catalog.sortWant') })
  }
  return items
})

const activeSort = computed(() => {
  if (searching.value) {
    return sort.value || 'relevance'
  }
  if (props.seriesOrder) {
    return sort.value || 'seriesno'
  }
  return sort.value || 'title'
})

const langOptions = computed(() => [
  { value: 'any', label: t('catalog.langAny') },
  { value: 'ru', label: t('catalog.langRu') },
  { value: 'en', label: t('catalog.langEn') },
  { value: 'uk', label: t('catalog.langUk') },
  { value: 'bg', label: t('catalog.langBg') },
])

const langChip = computed(() => langOptions.value.find((item) => item.value === lang.value)?.label)

const genreChip = ref('')
const authorChip = ref('')
const seriesChip = ref('')

watch(
  genreFilter,
  async (id) => {
    if (!id) {
      genreChip.value = ''
      return
    }
    try {
      const item = await catalog.getGenre(id)
      genreChip.value = item?.nameRu ?? ''
    } catch {
      genreChip.value = ''
    }
  },
  { immediate: true },
)

watch(
  authorFilter,
  async (id) => {
    if (!id) {
      authorChip.value = ''
      return
    }
    try {
      const item = await catalog.getAuthor(id)
      authorChip.value = item?.displayName ?? ''
    } catch {
      authorChip.value = ''
    }
  },
  { immediate: true },
)

watch(
  seriesFilter,
  async (id) => {
    if (!id) {
      seriesChip.value = ''
      return
    }
    try {
      const item = await catalog.getSeries(id)
      seriesChip.value = item?.name ?? ''
    } catch {
      seriesChip.value = ''
    }
  },
  { immediate: true },
)

onMounted(() => {
  draft.value = q.value
})
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col gap-3">
    <div class="flex flex-wrap items-center gap-2">
      <label class="sr-only" for="catalog-search">{{ t('catalog.search') }}</label>
      <Input
        id="catalog-search"
        ref="searchInput"
        :model-value="draft"
        :placeholder="t('catalog.search')"
        class="min-w-48 flex-1"
        @update:model-value="onDraftInput"
        @keydown="onSearchKey"
      />
      <Button variant="outline" size="sm" @click="filtersOpen = true">
        <Funnel class="size-4" />
        {{ t('catalog.filters') }}
      </Button>
      <div class="flex items-center gap-2">
        <span class="text-sm text-muted-foreground">{{ t('catalog.sort') }}</span>
        <Select :model-value="activeSort" @update:model-value="(value) => setSort(String(value))">
          <SelectTrigger class="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="opt in sortOptions" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      <ToggleGroup
        type="single"
        :model-value="app.catalogView"
        @update:model-value="(value) => value && app.changeCatalogView(value as CatalogView)"
      >
        <ToggleGroupItem value="tile">{{ t('catalog.tile') }}</ToggleGroupItem>
        <ToggleGroupItem value="table">{{ t('catalog.table') }}</ToggleGroupItem>
      </ToggleGroup>
      <Button v-if="showRandom" variant="outline" size="sm" @click="openRandom">
        {{ t('catalog.random') }}
      </Button>
    </div>

    <p v-if="!app.searchIndexReady" class="text-sm text-muted-foreground">
      {{ t('catalog.indexRebuilding') }}
      {{ t('catalog.submitToSearch') }}
    </p>

    <Sheet :open="filtersOpen" @update:open="filtersOpen = $event">
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>{{ t('catalog.filters') }}</SheetTitle>
          <SheetDescription>{{ t('catalog.filtersLead') }}</SheetDescription>
        </SheetHeader>
        <div class="grid gap-5">
          <div class="grid gap-2">
            <p class="text-sm text-muted-foreground">{{ t('catalog.lang') }}</p>
            <Select
              :model-value="lang || 'any'"
              @update:model-value="(value) => setLang(String(value))"
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in langOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <EntityFilter
            v-if="!props.genreId"
            kind="genre"
            :model-value="genreFilter"
            @update:model-value="(id) => setFilterId('genre', id)"
          />
          <EntityFilter
            v-if="!props.authorId"
            kind="author"
            :model-value="authorFilter"
            @update:model-value="(id) => setFilterId('author', id)"
          />
          <EntityFilter
            v-if="!props.seriesId"
            kind="series"
            :model-value="seriesFilter"
            @update:model-value="(id) => setFilterId('series', id)"
          />
          <div class="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              class="rounded-full"
              :variant="rated ? 'default' : 'outline'"
              @click="setRated(!rated)"
            >
              {{ t('catalog.filterRated') }}
            </Button>
            <Button
              type="button"
              size="sm"
              class="rounded-full"
              :variant="want ? 'default' : 'outline'"
              @click="setWant(!want)"
            >
              {{ t('catalog.filterWant') }}
            </Button>
          </div>
        </div>
        <SheetFooter>
          <Button variant="outline" @click="clearFilters">{{ t('list.resetFilters') }}</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>

    <div v-if="hasFilters || q" class="flex flex-wrap items-center gap-2 text-sm">
      <span v-if="foundLabel" class="tabular-nums">{{ foundLabel }}</span>
      <Badge v-if="lang" variant="secondary" class="gap-1 px-3 py-1">
        {{ langChip }}
        <button type="button" :aria-label="t('catalog.removeFilter')" @click="clearFilter('lang')">
          <X class="size-3" />
        </button>
      </Badge>
      <Badge v-if="!props.genreId && genreFilter" variant="secondary" class="gap-1 px-3 py-1">
        {{ genreChip || t('catalog.genre') }}
        <button type="button" :aria-label="t('catalog.removeFilter')" @click="clearFilter('genre')">
          <X class="size-3" />
        </button>
      </Badge>
      <Badge v-if="!props.authorId && authorFilter" variant="secondary" class="gap-1 px-3 py-1">
        {{ authorChip || t('catalog.author') }}
        <button
          type="button"
          :aria-label="t('catalog.removeFilter')"
          @click="clearFilter('author')"
        >
          <X class="size-3" />
        </button>
      </Badge>
      <Badge v-if="!props.seriesId && seriesFilter" variant="secondary" class="gap-1 px-3 py-1">
        {{ seriesChip || t('catalog.series') }}
        <button
          type="button"
          :aria-label="t('catalog.removeFilter')"
          @click="clearFilter('series')"
        >
          <X class="size-3" />
        </button>
      </Badge>
      <Badge v-if="rated" variant="secondary" class="gap-1 px-3 py-1">
        {{ t('catalog.filterRated') }}
        <button type="button" :aria-label="t('catalog.removeFilter')" @click="clearFilter('rated')">
          <X class="size-3" />
        </button>
      </Badge>
      <Badge v-if="want" variant="secondary" class="gap-1 px-3 py-1">
        {{ t('catalog.filterWant') }}
        <button type="button" :aria-label="t('catalog.removeFilter')" @click="clearFilter('want')">
          <X class="size-3" />
        </button>
      </Badge>
      <Button v-if="hasFilters || q" variant="ghost" size="sm" @click="clearFilters">
        {{ t('list.resetFilters') }}
      </Button>
    </div>
    <p v-else-if="foundLabel" class="text-sm tabular-nums text-muted-foreground">
      {{ foundLabel }}
    </p>

    <div v-if="showSearchHits" class="grid gap-4">
      <section v-if="state.authors.length" class="grid gap-2">
        <div class="flex items-baseline justify-between gap-3">
          <h2 class="text-sm font-medium text-muted-foreground">{{ t('palette.authors') }}</h2>
          <RouterLink
            v-if="authorsOverflow"
            class="text-sm underline-offset-4 hover:underline"
            :to="{ name: 'authors', query: { q } }"
          >
            {{ t('palette.allAuthors', { n: formatCappedCount(state.authorsTotal, locale) }) }}
          </RouterLink>
        </div>
        <ul class="flex flex-wrap gap-2">
          <li v-for="item in state.authors" :key="item.id">
            <Badge as-child variant="outline" class="text-sm hover:bg-accent">
              <RouterLink :to="{ name: 'author', params: { authorId: String(item.id) } }">
                <HighlightText :text="item.displayName" :query="q" />
              </RouterLink>
            </Badge>
          </li>
        </ul>
      </section>
      <section v-if="state.series.length" class="grid gap-2">
        <div class="flex items-baseline justify-between gap-3">
          <h2 class="text-sm font-medium text-muted-foreground">{{ t('palette.series') }}</h2>
          <RouterLink
            v-if="seriesOverflow"
            class="text-sm underline-offset-4 hover:underline"
            :to="{ name: 'series', query: { q } }"
          >
            {{ t('palette.allSeries', { n: formatCappedCount(state.seriesTotal, locale) }) }}
          </RouterLink>
        </div>
        <ul class="flex flex-wrap gap-2">
          <li v-for="item in state.series" :key="item.id">
            <Badge as-child variant="outline" class="text-sm hover:bg-accent">
              <RouterLink :to="{ name: 'seriesDetail', params: { seriesId: String(item.id) } }">
                <HighlightText :text="item.name" :query="q" />
              </RouterLink>
            </Badge>
          </li>
        </ul>
      </section>
    </div>

    <ListState
      class="flex min-h-0 flex-1 flex-col"
      :status="state.status"
      :empty-text="emptyText"
      :error-text="errorText"
      @retry="reload"
    >
      <template #loading>
        <WorkListSkeleton :view="app.catalogView as CatalogView" />
      </template>
      <template v-if="hasFilters" #empty>
        <Button variant="outline" @click="clearFilters">{{ t('list.resetFilters') }}</Button>
      </template>
      <VirtualWorkList
        v-if="state.items.length || state.loadingMore"
        :items="state.items"
        :view="app.catalogView as CatalogView"
        :query="q"
        :scroll-top="state.scrollTop"
        :loading-more="state.loadingMore"
        :exhausted="state.exhausted"
        :capped="state.capped && searching"
        :total-n="state.totalN"
        @end="loadMore"
        @scroll="catalog.rememberScroll(listKey, $event)"
      />
    </ListState>
  </div>
</template>
