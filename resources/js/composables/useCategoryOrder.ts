import { ref, watch } from 'vue';
import type { KiteCategory } from '@/types/news';

const STORAGE_KEY = 'news-category-order';
const DISABLED_KEY = 'news-disabled-categories';

const DEFAULT_ORDER = ['world', 'usa', 'business', 'technology', 'science', 'sports', 'gaming', 'onthisday'];

function loadArray(key: string): string[] {
    if (typeof window === 'undefined') {
return [];
}

    try {
        const raw = localStorage.getItem(key);

        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function saveArray(key: string, value: string[]): void {
    if (typeof window === 'undefined') {
return;
}

    localStorage.setItem(key, JSON.stringify(value));
}

const customOrder = ref<string[]>(loadArray(STORAGE_KEY));
const disabledSlugs = ref<string[]>(loadArray(DISABLED_KEY));

export function useCategoryOrder() {
    watch(customOrder, (val) => saveArray(STORAGE_KEY, val), { deep: true });
    watch(disabledSlugs, (val) => saveArray(DISABLED_KEY, val), { deep: true });

    function getOrderedCategories(categories: KiteCategory[]): KiteCategory[] {
        const order = customOrder.value.length > 0 ? customOrder.value : DEFAULT_ORDER;
        const bySlug = new Map(categories.map((c) => [c.slug, c]));

        const ordered: KiteCategory[] = [];

        for (const slug of order) {
            const cat = bySlug.get(slug);

            if (cat) {
ordered.push(cat);
}
        }

        for (const cat of categories) {
            if (!order.includes(cat.slug)) {
                ordered.push(cat);
            }
        }

        return ordered;
    }

    function getEnabledCategories(categories: KiteCategory[]): KiteCategory[] {
        return getOrderedCategories(categories).filter((c) => !disabledSlugs.value.includes(c.slug));
    }

    function getDisabledCategories(categories: KiteCategory[]): KiteCategory[] {
        return categories.filter((c) => disabledSlugs.value.includes(c.slug));
    }

    function toggleCategory(slug: string): void {
        const idx = disabledSlugs.value.indexOf(slug);

        if (idx >= 0) {
            disabledSlugs.value.splice(idx, 1);
        } else {
            disabledSlugs.value.push(slug);
        }
    }

    function enableCategory(slug: string): void {
        const idx = disabledSlugs.value.indexOf(slug);

        if (idx >= 0) {
disabledSlugs.value.splice(idx, 1);
}
    }

    function disableCategory(slug: string): void {
        if (!disabledSlugs.value.includes(slug)) {
            disabledSlugs.value.push(slug);
        }
    }

    function isEnabled(slug: string): boolean {
        return !disabledSlugs.value.includes(slug);
    }

    function moveCategory(slug: string, direction: 'up' | 'down', categories: KiteCategory[]): void {
        const ordered = getOrderedCategories(categories);
        const slugs = ordered.map((c) => c.slug);
        const idx = slugs.indexOf(slug);

        if (idx < 0) {
return;
}

        const targetIdx = direction === 'up' ? idx - 1 : idx + 1;

        if (targetIdx < 0 || targetIdx >= slugs.length) {
return;
}

        [slugs[idx], slugs[targetIdx]] = [slugs[targetIdx], slugs[idx]];
        customOrder.value = slugs;
    }

    function setOrder(slugs: string[]): void {
        customOrder.value = [...slugs];
    }

    function resetOrder(): void {
        customOrder.value = [];
        disabledSlugs.value = [];
    }

    return {
        customOrder,
        disabledSlugs,
        getOrderedCategories,
        getEnabledCategories,
        getDisabledCategories,
        toggleCategory,
        enableCategory,
        disableCategory,
        isEnabled,
        moveCategory,
        setOrder,
        resetOrder,
    };
}
