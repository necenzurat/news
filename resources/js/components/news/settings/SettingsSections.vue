<script setup lang="ts">
import { useSectionVisibility } from '@/composables/useSectionVisibility';

const { sections, toggle, moveSection, reset } = useSectionVisibility();
</script>

<template>
    <div class="space-y-4">
        <div class="flex items-center justify-between">
            <p class="text-sm text-gray-500 dark:text-gray-400">
                Toggle and reorder story sections
            </p>
            <button
                class="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                @click="reset"
            >
                Reset to defaults
            </button>
        </div>

        <div class="space-y-1">
            <div
                v-for="(section, idx) in sections"
                :key="section.id"
                :class="[
                    'group flex items-center justify-between rounded-lg border px-3 py-2.5 transition-all',
                    section.enabled
                        ? 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800'
                        : 'border-gray-100 bg-gray-50 opacity-50 dark:border-gray-800 dark:bg-gray-900',
                ]"
            >
                <div class="flex items-center gap-3">
                    <button
                        :class="[
                            'flex h-5 w-5 items-center justify-center rounded border text-xs transition-colors',
                            section.id === 'sources'
                                ? 'cursor-not-allowed border-gray-900 bg-gray-900 text-white opacity-60 dark:border-white dark:bg-white dark:text-gray-900'
                                : section.enabled
                                    ? 'border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900'
                                    : 'border-gray-300 bg-white dark:border-gray-600 dark:bg-gray-800',
                        ]"
                        :disabled="section.id === 'sources'"
                        :title="section.id === 'sources' ? 'Sources are always visible' : undefined"
                        @click="toggle(section.id)"
                    >
                        <span v-if="section.enabled">✓</span>
                    </button>
                    <span class="text-sm text-gray-900 dark:text-gray-100">
                        {{ section.name }}
                        <span v-if="section.id === 'sources'" class="text-xs text-gray-400 dark:text-gray-500">(always on)</span>
                    </span>
                </div>

                <div class="flex gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                        :disabled="idx === 0"
                        class="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-30 dark:hover:bg-gray-700 dark:hover:text-gray-300"
                        @click="moveSection(section.id, 'up')"
                    >
                        <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                            <path fill-rule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clip-rule="evenodd" />
                        </svg>
                    </button>
                    <button
                        :disabled="idx === sections.length - 1"
                        class="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-30 dark:hover:bg-gray-700 dark:hover:text-gray-300"
                        @click="moveSection(section.id, 'down')"
                    >
                        <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                            <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>
