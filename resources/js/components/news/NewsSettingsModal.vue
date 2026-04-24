<script setup lang="ts">
import { ref } from 'vue';
import SettingsAppearance from '@/components/news/settings/SettingsAppearance.vue';
import SettingsCategories from '@/components/news/settings/SettingsCategories.vue';
import SettingsFilters from '@/components/news/settings/SettingsFilters.vue';
import SettingsSections from '@/components/news/settings/SettingsSections.vue';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import type { KiteCategory } from '@/types/news';

defineProps<{
    open: boolean;
    categories: KiteCategory[];
}>();

const emit = defineEmits<{
    'update:open': [value: boolean];
}>();

const tabs = [
    { id: 'appearance', label: 'Appearance', icon: '◑' },
    { id: 'categories', label: 'Categories', icon: '▤' },
    { id: 'filters', label: 'Filters', icon: '⊘' },
    { id: 'sections', label: 'Sections', icon: '☰' },
] as const;

type TabId = (typeof tabs)[number]['id'];

const activeTab = ref<TabId>('appearance');
</script>

<template>
    <Dialog :open="open" @update:open="emit('update:open', $event)">
        <DialogContent class="!max-w-2xl !p-0 !gap-0 max-h-[85vh] overflow-hidden" :show-close-button="true">
            <DialogHeader class="px-6 pt-5 pb-0">
                <DialogTitle class="text-lg font-semibold">News Settings</DialogTitle>
                <DialogDescription class="text-sm text-gray-500 dark:text-gray-400">
                    Customize your reading experience
                </DialogDescription>
            </DialogHeader>

            <nav class="flex gap-1 border-b border-gray-200 px-6 pt-3 dark:border-gray-700">
                <button
                    v-for="tab in tabs"
                    :key="tab.id"
                    :class="[
                        'relative px-3 py-2 text-sm font-medium transition-colors',
                        activeTab === tab.id
                            ? 'text-gray-900 dark:text-white'
                            : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300',
                    ]"
                    @click="activeTab = tab.id"
                >
                    <span class="flex items-center gap-1.5">
                        <span class="text-xs">{{ tab.icon }}</span>
                        {{ tab.label }}
                    </span>
                    <span
                        v-if="activeTab === tab.id"
                        class="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900 dark:bg-white"
                    />
                </button>
            </nav>

            <div class="overflow-y-auto px-6 py-5" style="max-height: calc(85vh - 140px)">
                <SettingsAppearance v-if="activeTab === 'appearance'" />
                <SettingsCategories v-else-if="activeTab === 'categories'" :categories="categories" />
                <SettingsFilters v-else-if="activeTab === 'filters'" />
                <SettingsSections v-else-if="activeTab === 'sections'" />
            </div>
        </DialogContent>
    </Dialog>
</template>
