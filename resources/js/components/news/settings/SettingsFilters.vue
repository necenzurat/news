<script setup lang="ts">
import { ref } from 'vue';
import { useContentFilter   } from '@/composables/useContentFilter';
import type {FilterMode, FilterScope} from '@/composables/useContentFilter';

const {
    config,
    presets,
    togglePreset,
    setMode,
    setScope,
    setCustomKeywords,
    toggleShowCount,
    resetAll,
    exportConfig,
    importConfig,
} = useContentFilter();

const customInput = ref(config.value.customKeywords.join(', '));
const showImportExport = ref(false);
const importInput = ref('');
const importError = ref('');

function handleCustomKeywords(): void {
    const keywords = customInput.value
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean);
    setCustomKeywords(keywords);
}

function handleImport(): void {
    importError.value = '';

    if (importConfig(importInput.value)) {
        customInput.value = config.value.customKeywords.join(', ');
        showImportExport.value = false;
        importInput.value = '';
    } else {
        importError.value = 'Invalid JSON format';
    }
}

const modes: { value: FilterMode; label: string; desc: string }[] = [
    { value: 'blur', label: 'Blur', desc: 'Stories are blurred but visible' },
    { value: 'hide', label: 'Hide', desc: 'Stories are completely hidden' },
];

const scopes: { value: FilterScope; label: string }[] = [
    { value: 'title', label: 'Title only' },
    { value: 'summary', label: 'Title + Summary' },
    { value: 'all', label: 'All content' },
];

const activePresetCount = $computed(() =>
    presets.filter((p) => config.value.presets[p.id]).length,
);
</script>

<template>
    <div class="space-y-6">
        <div>
            <div class="mb-3 flex items-center justify-between">
                <h3 class="text-sm font-medium text-gray-900 dark:text-gray-100">Topic Filters</h3>
                <span class="text-xs text-gray-400 dark:text-gray-500">
                    {{ activePresetCount }} active
                </span>
            </div>
            <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <button
                    v-for="preset in presets"
                    :key="preset.id"
                    :class="[
                        'rounded-lg border px-3 py-2 text-left text-sm transition-all',
                        config.presets[preset.id]
                            ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-900/30 dark:text-red-300'
                            : 'border-gray-200 text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:text-gray-400 dark:hover:border-gray-600',
                    ]"
                    @click="togglePreset(preset.id)"
                >
                    {{ preset.label }}
                </button>
            </div>
        </div>

        <div>
            <h3 class="mb-2 text-sm font-medium text-gray-900 dark:text-gray-100">Custom Keywords</h3>
            <input
                v-model="customInput"
                type="text"
                placeholder="e.g. blockchain, nft, metaverse"
                class="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-gray-400 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500 dark:focus:border-gray-500"
                @change="handleCustomKeywords"
            />
            <p class="mt-1 text-xs text-gray-400 dark:text-gray-500">Comma-separated keywords</p>
        </div>

        <div>
            <h3 class="mb-2 text-sm font-medium text-gray-900 dark:text-gray-100">Filter Mode</h3>
            <div class="flex gap-2">
                <button
                    v-for="mode in modes"
                    :key="mode.value"
                    :class="[
                        'flex-1 rounded-lg border px-3 py-2.5 text-left transition-all',
                        config.mode === mode.value
                            ? 'border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900'
                            : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600',
                    ]"
                    @click="setMode(mode.value)"
                >
                    <div class="text-sm font-medium">{{ mode.label }}</div>
                    <div :class="[
                        'text-xs',
                        config.mode === mode.value
                            ? 'text-gray-300 dark:text-gray-600'
                            : 'text-gray-400 dark:text-gray-500',
                    ]">
                        {{ mode.desc }}
                    </div>
                </button>
            </div>
        </div>

        <div>
            <h3 class="mb-2 text-sm font-medium text-gray-900 dark:text-gray-100">Filter Scope</h3>
            <div class="flex gap-1.5">
                <button
                    v-for="scope in scopes"
                    :key="scope.value"
                    :class="[
                        'rounded-lg border px-3 py-2 text-sm transition-all',
                        config.scope === scope.value
                            ? 'border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900'
                            : 'border-gray-200 text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:text-gray-400 dark:hover:border-gray-600',
                    ]"
                    @click="setScope(scope.value)"
                >
                    {{ scope.label }}
                </button>
            </div>
        </div>

        <div class="flex items-center justify-between">
            <label class="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                <input
                    type="checkbox"
                    :checked="config.showCount"
                    class="h-4 w-4 rounded border-gray-300 accent-gray-900 dark:accent-white"
                    @change="toggleShowCount"
                />
                Show filtered story count
            </label>
        </div>

        <div class="flex items-center justify-between border-t border-gray-200 pt-4 dark:border-gray-700">
            <button
                class="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                @click="showImportExport = !showImportExport"
            >
                Import / Export
            </button>
            <button
                class="text-xs text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300"
                @click="resetAll"
            >
                Reset all filters
            </button>
        </div>

        <div v-if="showImportExport" class="space-y-3 rounded-lg border border-gray-200 p-3 dark:border-gray-700">
            <div>
                <h4 class="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">Export</h4>
                <textarea
                    :value="exportConfig()"
                    readonly
                    class="w-full rounded border border-gray-200 bg-gray-50 px-2 py-1.5 font-mono text-xs text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                    rows="3"
                    @click="($event.target as HTMLTextAreaElement).select()"
                />
            </div>
            <div>
                <h4 class="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">Import</h4>
                <textarea
                    v-model="importInput"
                    placeholder="Paste exported JSON here"
                    class="w-full rounded border border-gray-200 bg-white px-2 py-1.5 font-mono text-xs text-gray-700 placeholder-gray-400 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
                    rows="3"
                />
                <div class="mt-1.5 flex items-center gap-2">
                    <button
                        class="rounded bg-gray-900 px-3 py-1 text-xs text-white hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                        @click="handleImport"
                    >
                        Import
                    </button>
                    <span v-if="importError" class="text-xs text-red-500">{{ importError }}</span>
                </div>
            </div>
        </div>
    </div>
</template>
