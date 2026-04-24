import { ref, watch } from 'vue';

export type FontSize = 'xs' | 'small' | 'normal' | 'large' | 'xl';

export interface NewsAppearanceConfig {
    fontSize: FontSize;
    storyCount: number;
}

const STORAGE_KEY = 'news-appearance';

const FONT_SIZE_MAP: Record<FontSize, string> = {
    xs: '13px',
    small: '14px',
    normal: '15px',
    large: '16px',
    xl: '18px',
};

const FONT_SIZE_LABELS: Record<FontSize, string> = {
    xs: 'Extra Small',
    small: 'Small',
    normal: 'Normal',
    large: 'Large',
    xl: 'Extra Large',
};

const defaultConfig: NewsAppearanceConfig = {
    fontSize: 'normal',
    storyCount: 20,
};

function loadConfig(): NewsAppearanceConfig {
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

function saveConfig(config: NewsAppearanceConfig): void {
    if (typeof window === 'undefined') {
return;
}

    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

function applyFontSize(size: FontSize): void {
    if (typeof document === 'undefined') {
return;
}

    document.documentElement.style.setProperty('--news-font-size', FONT_SIZE_MAP[size]);
}

const config = ref<NewsAppearanceConfig>(loadConfig());

export function useNewsAppearance() {
    watch(
        () => config.value.fontSize,
        (size) => applyFontSize(size),
        { immediate: true },
    );

    watch(config, (val) => saveConfig(val), { deep: true });

    function setFontSize(size: FontSize): void {
        config.value.fontSize = size;
    }

    function setStoryCount(count: number): void {
        config.value.storyCount = Math.max(3, Math.min(20, count));
    }

    return {
        config,
        fontSizeLabels: FONT_SIZE_LABELS,
        fontSizes: Object.keys(FONT_SIZE_MAP) as FontSize[],
        setFontSize,
        setStoryCount,
    };
}
