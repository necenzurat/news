import { ref } from 'vue';
import type { CategoryData, Story } from '@/types/news';

const storiesCache = new Map<string, CategoryData>();

export function useNews() {
    const stories = ref<Story[]>([]);
    const loading = ref(false);
    const error = ref<string | null>(null);
    const categoryName = ref('');
    const timestamp = ref(0);
    const readCount = ref(0);
    const currentSlug = ref('');

    async function loadCategory(slug: string) {
        if (currentSlug.value === slug && stories.value.length > 0) {
return;
}

        currentSlug.value = slug;
        loading.value = true;
        error.value = null;

        if (storiesCache.has(slug)) {
            const cached = storiesCache.get(slug)!;
            stories.value = cached.clusters;
            categoryName.value = cached.category;
            timestamp.value = cached.timestamp;
            readCount.value = cached.read;
            loading.value = false;

            return;
        }

        try {
            const response = await fetch(`/api/news/${slug}`);

            if (!response.ok) {
throw new Error('Failed to load stories');
}

            const data: CategoryData = await response.json();
            storiesCache.set(slug, data);
            stories.value = data.clusters;
            categoryName.value = data.category;
            timestamp.value = data.timestamp;
            readCount.value = data.read;
        } catch (e) {
            error.value = e instanceof Error ? e.message : 'Unknown error';
            stories.value = [];
        } finally {
            loading.value = false;
        }
    }

    return {
        stories,
        loading,
        error,
        categoryName,
        timestamp,
        readCount,
        currentSlug,
        loadCategory,
    };
}
