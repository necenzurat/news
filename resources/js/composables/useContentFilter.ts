import { computed, ref, watch } from 'vue';
import filtersData from '@/data/contentFilters.json';
import type { Story } from '@/types/news';

export type FilterMode = 'hide' | 'blur';
export type FilterScope = 'title' | 'summary' | 'all';

export interface PresetFilter {
    id: string;
    label: string;
    keywords: Record<string, string[]>;
}

export interface ContentFilterConfig {
    presets: Record<string, boolean>;
    customKeywords: string[];
    mode: FilterMode;
    scope: FilterScope;
    showCount: boolean;
}

const STORAGE_KEY = 'news-content-filter';

const defaultConfig: ContentFilterConfig = {
    presets: {},
    customKeywords: [],
    mode: 'blur',
    scope: 'all',
    showCount: true,
};

function loadConfig(): ContentFilterConfig {
    if (typeof window === 'undefined') {
return { ...defaultConfig };
}

    try {
        const raw = localStorage.getItem(STORAGE_KEY);

        if (!raw) {
return { ...defaultConfig };
}

        return { ...defaultConfig, ...JSON.parse(raw) };
    } catch {
        return { ...defaultConfig };
    }
}

function saveConfig(config: ContentFilterConfig): void {
    if (typeof window === 'undefined') {
return;
}

    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

const presets: PresetFilter[] = (filtersData as { filters: PresetFilter[] }).filters;
const config = ref<ContentFilterConfig>(loadConfig());

function escapeRegex(str: string): string {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getActiveKeywords(cfg: ContentFilterConfig): string[] {
    const lang = typeof navigator !== 'undefined' ? navigator.language?.split('-')[0] ?? 'en' : 'en';
    const keywords: string[] = [...cfg.customKeywords];

    for (const preset of presets) {
        if (cfg.presets[preset.id]) {
            const langKeywords = preset.keywords[lang] ?? preset.keywords['default'] ?? preset.keywords['en'] ?? [];
            keywords.push(...langKeywords);
        }
    }

    return [...new Set(keywords.map((k) => k.toLowerCase()))];
}

function matchesKeywords(text: string, keywords: string[]): string[] {
    const normalized = text.toLowerCase();
    const matched: string[] = [];

    for (const keyword of keywords) {
        try {
            const pattern = new RegExp(`\\b${escapeRegex(keyword)}\\b`, 'i');

            if (pattern.test(normalized)) {
                matched.push(keyword);
            }
        } catch {
            if (normalized.includes(keyword)) {
                matched.push(keyword);
            }
        }
    }

    return matched;
}

function getStoryText(story: Story, scope: FilterScope): string {
    if (scope === 'title') {
return story.title;
}

    if (scope === 'summary') {
return `${story.title} ${story.short_summary}`;
}

    return [
        story.title,
        story.short_summary,
        story.did_you_know ?? '',
        ...(story.talking_points ?? []),
        story.quote ?? '',
        story.historical_background ?? '',
    ].join(' ');
}

export interface FilteredStory extends Story {
    _filtered?: boolean;
    _matchedKeywords?: string[];
}

export function useContentFilter() {
    const activeKeywords = computed(() => getActiveKeywords(config.value));

    watch(config, (val) => saveConfig(val), { deep: true });

    function shouldFilter(story: Story): { shouldFilter: boolean; matchedKeywords: string[] } {
        const keywords = activeKeywords.value;

        if (keywords.length === 0) {
return { shouldFilter: false, matchedKeywords: [] };
}

        const text = getStoryText(story, config.value.scope);
        const matched = matchesKeywords(text, keywords);

        return { shouldFilter: matched.length > 0, matchedKeywords: matched };
    }

    function filterStories(stories: Story[]): { visible: FilteredStory[]; hiddenCount: number } {
        const keywords = activeKeywords.value;

        if (keywords.length === 0) {
            return { visible: stories, hiddenCount: 0 };
        }

        let hiddenCount = 0;
        const visible: FilteredStory[] = [];

        for (const story of stories) {
            const result = shouldFilter(story);

            if (result.shouldFilter) {
                if (config.value.mode === 'hide') {
                    hiddenCount++;
                    continue;
                }

                visible.push({ ...story, _filtered: true, _matchedKeywords: result.matchedKeywords });
            } else {
                visible.push(story);
            }
        }

        return { visible, hiddenCount };
    }

    function togglePreset(id: string): void {
        config.value.presets[id] = !config.value.presets[id];
    }

    function setMode(mode: FilterMode): void {
        config.value.mode = mode;
    }

    function setScope(scope: FilterScope): void {
        config.value.scope = scope;
    }

    function setCustomKeywords(keywords: string[]): void {
        config.value.customKeywords = keywords.map((k) => k.trim()).filter(Boolean);
    }

    function toggleShowCount(): void {
        config.value.showCount = !config.value.showCount;
    }

    function resetAll(): void {
        config.value = { ...defaultConfig };
    }

    function exportConfig(): string {
        return JSON.stringify(config.value, null, 2);
    }

    function importConfig(json: string): boolean {
        try {
            const parsed = JSON.parse(json);
            config.value = { ...defaultConfig, ...parsed };

            return true;
        } catch {
            return false;
        }
    }

    return {
        config,
        presets,
        shouldFilter,
        filterStories,
        togglePreset,
        setMode,
        setScope,
        setCustomKeywords,
        toggleShowCount,
        resetAll,
        exportConfig,
        importConfig,
    };
}
