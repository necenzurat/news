<script setup lang="ts">
import { useAppearance } from '@/composables/useAppearance';
import { useNewsAppearance  } from '@/composables/useNewsAppearance';
import type {FontSize} from '@/composables/useNewsAppearance';

const { appearance, updateAppearance } = useAppearance();
const { config, fontSizeLabels, fontSizes, setFontSize, setStoryCount } = useNewsAppearance();

const themes = [
    { value: 'light' as const, label: 'Light', icon: '☀' },
    { value: 'dark' as const, label: 'Dark', icon: '🌙' },
    { value: 'system' as const, label: 'System', icon: '💻' },
];
</script>

<template>
    <div class="space-y-6">
        <div>
            <h3 class="mb-3 text-sm font-medium text-gray-900 dark:text-gray-100">Theme</h3>
            <div class="flex gap-2">
                <button
                    v-for="theme in themes"
                    :key="theme.value"
                    :class="[
                        'flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm transition-all',
                        appearance === theme.value
                            ? 'border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900'
                            : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:border-gray-600',
                    ]"
                    @click="updateAppearance(theme.value)"
                >
                    <span>{{ theme.icon }}</span>
                    {{ theme.label }}
                </button>
            </div>
        </div>

        <div>
            <h3 class="mb-3 text-sm font-medium text-gray-900 dark:text-gray-100">Font Size</h3>
            <div class="flex gap-1.5">
                <button
                    v-for="size in fontSizes"
                    :key="size"
                    :class="[
                        'rounded-lg border px-3 py-2 text-sm transition-all',
                        config.fontSize === size
                            ? 'border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900'
                            : 'border-gray-200 text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:text-gray-400 dark:hover:border-gray-600',
                    ]"
                    @click="setFontSize(size as FontSize)"
                >
                    {{ fontSizeLabels[size as FontSize] }}
                </button>
            </div>
            <p class="mt-2 text-xs text-gray-400 dark:text-gray-500">
                Affects story text in the news feed
            </p>
        </div>

        <div>
            <h3 class="mb-3 text-sm font-medium text-gray-900 dark:text-gray-100">
                Stories per category
                <span class="ml-2 font-normal text-gray-400 dark:text-gray-500">{{ config.storyCount }}</span>
            </h3>
            <input
                type="range"
                :value="config.storyCount"
                min="3"
                max="20"
                step="1"
                class="h-2 w-full cursor-pointer appearance-none rounded-full bg-gray-200 accent-gray-900 dark:bg-gray-700 dark:accent-white"
                @input="setStoryCount(Number(($event.target as HTMLInputElement).value))"
            />
            <div class="mt-1 flex justify-between text-xs text-gray-400 dark:text-gray-500">
                <span>3</span>
                <span>20</span>
            </div>
        </div>
    </div>
</template>
