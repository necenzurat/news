<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { computed, onMounted, ref, watch } from 'vue';
import CategoryNav from '@/components/news/CategoryNav.vue';
import KeyboardHelpOverlay from '@/components/news/KeyboardHelpOverlay.vue';
import NewsSettingsModal from '@/components/news/NewsSettingsModal.vue';
import StoryCard from '@/components/news/StoryCard.vue';
import StorySkeleton from '@/components/news/StorySkeleton.vue';
import { useCategoryOrder } from '@/composables/useCategoryOrder';
import { useContentFilter  } from '@/composables/useContentFilter';
import type {FilteredStory} from '@/composables/useContentFilter';
import { useKeyboardNav } from '@/composables/useKeyboardNav';
import { useNews } from '@/composables/useNews';
import { useNewsAppearance } from '@/composables/useNewsAppearance';
import { useReadState } from '@/composables/useReadState';
import type { KiteCategory } from '@/types/news';

const props = defineProps<{
    categories: KiteCategory[];
    timestamp: number;
}>();

const { stories, loading, error, categoryName, timestamp: dataTimestamp, loadCategory } = useNews();
const { filterStories, config: filterConfig } = useContentFilter();
const { getEnabledCategories } = useCategoryOrder();
const { config: appearanceConfig } = useNewsAppearance();
const { isRead, markRead, markAllRead } = useReadState();

const activeSlug = ref('');
const expandedIndex = ref<number | null>(null);
const darkMode = ref(false);
const settingsOpen = ref(false);

const enabledCategories = computed(() => getEnabledCategories(props.categories));

const limitedStories = computed(() => stories.value.slice(0, appearanceConfig.value.storyCount));

const filteredResult = computed(() => filterStories(limitedStories.value));
const displayStories = computed(() => filteredResult.value.visible as FilteredStory[]);
const hiddenCount = computed(() => filteredResult.value.hiddenCount);

const allClusterNumbers = computed(() => stories.value.map((s) => s.cluster_number));
const unreadExists = computed(() =>
    stories.value.some((s) => !isRead(activeSlug.value, s.cluster_number)),
);

const { selectedIndex, showHelp, resetSelection } = useKeyboardNav({
    totalStories: () => displayStories.value.length,
    onToggle: (index: number) => toggleStory(index),
});

const lastUpdated = computed(() => {
    const ts = dataTimestamp.value;

    if (!ts) {
return '';
}

    const date = new Date(ts * 1000);

    return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    });
});

function selectCategory(slug: string) {
    activeSlug.value = slug;
    expandedIndex.value = null;
    resetSelection();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleStory(index: number) {
    if (expandedIndex.value === index) {
        expandedIndex.value = null;
    } else {
        expandedIndex.value = index;
        const story = displayStories.value[index];

        if (story) {
            markRead(activeSlug.value, story.cluster_number);
        }
    }
}

function handleMarkAllRead() {
    markAllRead(activeSlug.value, allClusterNumbers.value);
}

function toggleDarkMode() {
    darkMode.value = !darkMode.value;
    document.documentElement.classList.toggle('dark', darkMode.value);
    localStorage.setItem('news-dark-mode', darkMode.value ? 'dark' : 'light');
}

onMounted(() => {
    const stored = localStorage.getItem('news-dark-mode');

    if (stored === 'dark' || (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        darkMode.value = true;
        document.documentElement.classList.add('dark');
    }

    if (enabledCategories.value.length > 0) {
        activeSlug.value = enabledCategories.value[0].slug;
    }
});

watch(activeSlug, (slug) => {
    if (slug) {
loadCategory(slug);
}
});

watch(enabledCategories, (cats) => {
    if (cats.length > 0 && !cats.find((c) => c.slug === activeSlug.value)) {
        activeSlug.value = cats[0].slug;
    }
});
</script>

<template>
    <Head :title="categoryName || 'News'">
        <link rel="preconnect" href="https://rsms.me/" />
        <link rel="stylesheet" href="https://rsms.me/inter/inter.css" />
    </Head>

    <div
        class="min-h-screen bg-white font-['Inter',sans-serif] text-gray-900 dark:bg-gray-950 dark:text-gray-100"
        :style="{ fontSize: 'var(--news-font-size, 15px)' }"
    >
        <header class="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur-sm dark:border-gray-800 dark:bg-gray-950/95">
            <div class="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
                <div class="flex items-center gap-3">
                    <h1 class="text-lg font-bold tracking-tight">News</h1>
                    <span class="hidden text-xs text-gray-400 sm:inline dark:text-gray-500">Elevated.</span>
                </div>

                <div class="flex items-center gap-2">
                    <span v-if="lastUpdated" class="hidden text-xs text-gray-400 sm:inline dark:text-gray-500">
                        Updated {{ lastUpdated }}
                    </span>

                    <button
                        v-if="unreadExists && !loading"
                        class="rounded-lg px-2 py-1.5 text-xs text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                        title="Mark all as read"
                        @click="handleMarkAllRead"
                    >
                        Mark all read
                    </button>

                    <button
                        class="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                        title="Settings"
                        @click="settingsOpen = true"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fill-rule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clip-rule="evenodd" />
                        </svg>
                    </button>

                    <button
                        class="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                        @click="toggleDarkMode"
                        :title="darkMode ? 'Switch to light mode' : 'Switch to dark mode'"
                    >
                        <svg v-if="darkMode" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fill-rule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clip-rule="evenodd" />
                        </svg>
                        <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                        </svg>
                    </button>
                </div>
            </div>
        </header>

        <div class="sticky top-[53px] z-20 bg-white dark:bg-gray-950">
            <div class="mx-auto max-w-4xl">
                <CategoryNav
                    :categories="enabledCategories"
                    :active-slug="activeSlug"
                    @select="selectCategory"
                />
            </div>
        </div>

        <main class="mx-auto max-w-4xl">
            <div v-if="loading">
                <StorySkeleton v-for="i in 8" :key="i" />
            </div>

            <div v-else-if="error" class="px-4 py-12 text-center sm:px-6">
                <p class="text-sm text-red-500">{{ error }}</p>
                <button
                    class="mt-3 text-sm text-blue-600 hover:underline dark:text-blue-400"
                    @click="loadCategory(activeSlug)"
                >
                    Try again
                </button>
            </div>

            <div v-else-if="displayStories.length === 0 && hiddenCount === 0" class="px-4 py-12 text-center sm:px-6">
                <p class="text-sm text-gray-500 dark:text-gray-400">No stories available for this category.</p>
            </div>

            <div v-else>
                <div
                    v-if="hiddenCount > 0 && filterConfig.showCount"
                    class="border-b border-gray-100 px-4 py-2 text-center dark:border-gray-800"
                >
                    <span class="text-xs text-gray-400 dark:text-gray-500">
                        {{ hiddenCount }} {{ hiddenCount === 1 ? 'story' : 'stories' }} hidden by filters
                    </span>
                </div>

                <StoryCard
                    v-for="(story, i) in displayStories"
                    :key="story.cluster_number"
                    :story="story"
                    :expanded="expandedIndex === i"
                    :selected="selectedIndex === i"
                    :read="isRead(activeSlug, story.cluster_number)"
                    :blurred="story._filtered === true"
                    :data-story-index="i"
                    @toggle="toggleStory(i)"
                />

                <div v-if="displayStories.length === 0 && hiddenCount > 0" class="px-4 py-12 text-center sm:px-6">
                    <p class="text-sm text-gray-500 dark:text-gray-400">All stories in this category are filtered.</p>
                    <button
                        class="mt-2 text-sm text-blue-600 hover:underline dark:text-blue-400"
                        @click="settingsOpen = true"
                    >
                        Adjust filters
                    </button>
                </div>
            </div>

            <footer class="border-t border-gray-100 px-4 py-8 text-center dark:border-gray-800">
                <p class="text-xs text-gray-400 dark:text-gray-500">
                    News data from
                    <a
                        href="https://news.kagi.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="text-blue-500 hover:underline"
                    >Kagi News</a>.
                    Updated once daily. Zero tracking, zero ads.
                    <span class="mx-1">·</span>
                    Press <kbd class="rounded border border-gray-300 bg-gray-100 px-1 py-0.5 font-mono text-[10px] dark:border-gray-600 dark:bg-gray-800">?</kbd> for shortcuts
                </p>
            </footer>
        </main>

        <NewsSettingsModal
            :open="settingsOpen"
            :categories="categories"
            @update:open="settingsOpen = $event"
        />

        <KeyboardHelpOverlay
            :open="showHelp"
            @close="showHelp = false"
        />
    </div>
</template>
