<script setup lang="ts">
// VitePress' VPHome (1.6), with one change: the home page's root is a <main>
// landmark. The default renders the hero, features and content in a <div>, so
// the home page had no <main> at all (the doc layout has one), which screen
// readers use to skip the navigation and audits flag. Swapped in for VPHome
// through the vite alias in config.ts.
import { VPHomeContent, VPHomeFeatures, VPHomeHero } from 'vitepress/theme'
import { useData } from 'vitepress'

const { frontmatter, theme } = useData()
</script>

<template>
  <main
    id="main"
    class="VPHome"
    :class="{
      'external-link-icon-enabled': theme.externalLinkIcon
    }">
    <slot name="home-hero-before" />
    <VPHomeHero>
      <template #home-hero-info-before><slot name="home-hero-info-before" /></template>
      <template #home-hero-info><slot name="home-hero-info" /></template>
      <template #home-hero-info-after><slot name="home-hero-info-after" /></template>
      <template #home-hero-actions-after><slot name="home-hero-actions-after" /></template>
      <template #home-hero-image><slot name="home-hero-image" /></template>
    </VPHomeHero>
    <slot name="home-hero-after" />

    <slot name="home-features-before" />
    <VPHomeFeatures />
    <slot name="home-features-after" />

    <VPHomeContent v-if="frontmatter.markdownStyles !== false">
      <Content />
    </VPHomeContent>
    <Content v-else />
  </main>
</template>

<style scoped>
.VPHome {
  margin-bottom: 96px;
}

@media (min-width: 768px) {
  .VPHome {
    margin-bottom: 128px;
  }
}
</style>
