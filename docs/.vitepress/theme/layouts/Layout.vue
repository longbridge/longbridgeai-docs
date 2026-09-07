<script setup lang="ts">
import { onMounted } from 'vue'
import Breadcrumb from '../components/Breadcrumb/index.vue'
import Layout from './LayoutInner.vue'
import { useI18nSync, useHighlighter, useLLMMarkdownLink } from '../composables'
import { useData } from 'vitepress'
import { getQueryTheme } from '../utils/query-theme'

// 使用抽离的 hooks
useI18nSync()
useHighlighter()

const { llmMarkdownLink } = useLLMMarkdownLink()
const { frontmatter, isDark } = useData()

// 仅在首屏应用 ?theme=dark|light 作为初始主题，之后交还给用户手动切换
onMounted(() => {
  const queryTheme = getQueryTheme(window.location.search)

  if (queryTheme !== undefined && isDark.value !== queryTheme) {
    isDark.value = queryTheme
  }
})
</script>

<template>
  <Layout>
    <template #doc-top>
      <div class="-mt-4">
        <Breadcrumb v-if="frontmatter.breadcrumb !== false" />
      </div>
    </template>
  </Layout>
</template>

<style>
::view-transition-old(root),
::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
}

::view-transition-old(root),
.dark::view-transition-new(root) {
  z-index: 1;
}

::view-transition-new(root),
.dark::view-transition-old(root) {
  z-index: 9999;
}

.VPSwitchAppearance {
  width: 22px !important;
}

.VPSwitchAppearance .check {
  transform: none !important;
}

.VPSidebar .VPSidebarItem.level-0 {
  @apply pb-2.5;
}

.VPSidebar .level-1.is-link {
  @apply -ml-2;
}

/* 全站 Beta 标识：文档内容仍在完善中，稳定后移除 */
.VPNavBarTitle .title::after {
  content: 'Beta';
  margin-left: 8px;
  padding: 1px 8px;
  border-radius: 10px;
  font-size: 11px;
  font-weight: 600;
  line-height: 18px;
  letter-spacing: 0.3px;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  flex-shrink: 0;
}
</style>
