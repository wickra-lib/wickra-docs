<script setup lang="ts">
// VitePress' VPSidebarGroup (1.6), rendering the indicator families lean: a
// family's items appear only on a page of that family, every other family is
// just its heading, which links to its section of Indicators-Overview. The
// full sidebar put all 515 indicator links (581 in all) into the HTML of every
// page, so an indicator page was ~40 % navigation template; now it carries its
// own family and the way to the rest. Swapped in for VPSidebarGroup through the
// vite alias in config.ts.
import type { DefaultTheme } from 'vitepress/theme'
import { useData } from 'vitepress'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import VPSidebarItem from 'vitepress/dist/client/theme-default/components/VPSidebarItem.vue'

const props = defineProps<{
  items: DefaultTheme.SidebarItem[]
}>()

const { page } = useData()

const isFamily = (group: DefaultTheme.SidebarItem) =>
  !!group.items?.length && group.items.every((i) => i.link?.startsWith('/Indicators/Indicator-'))

const groups = computed(() => {
  const here = `/${page.value.relativePath.replace(/\.md$/, '')}`
  return props.items.map((group) => {
    if (!isFamily(group)) return group
    const own = group.items!.some((i) => i.link === here)
    return own ? { ...group, collapsed: false } : { text: group.text, link: group.link }
  })
})

const disableTransition = ref(true)

let timer: ReturnType<typeof setTimeout> | null = null

onMounted(() => {
  timer = setTimeout(() => {
    timer = null
    disableTransition.value = false
  }, 300)
})

onBeforeUnmount(() => {
  if (timer != null) {
    clearTimeout(timer)
    timer = null
  }
})
</script>

<template>
  <div
    v-for="item in groups"
    :key="item.text"
    class="group"
    :class="{ 'no-transition': disableTransition }"
  >
    <VPSidebarItem :item="item" :depth="0" />
  </div>
</template>

<style scoped>
.no-transition :deep(.caret-icon) {
  transition: none;
}

.group + .group {
  border-top: 1px solid var(--vp-c-divider);
  padding-top: 10px;
}

@media (min-width: 960px) {
  .group {
    padding-top: 10px;
    width: calc(var(--vp-sidebar-width) - 64px);
  }
}
</style>
