<script setup lang="ts">
import { computed, ref } from 'vue';
import StoryExpanded from '@/components/news/StoryExpanded.vue';
import type { FilteredStory } from '@/composables/useContentFilter';

const props = defineProps<{
    story: FilteredStory;
    expanded: boolean;
    selected?: boolean;
    read?: boolean;
    blurred?: boolean;
}>();

const emit = defineEmits<{
    toggle: [];
}>();

const revealed = ref(false);

const isBlurred = computed(() => props.blurred && !revealed.value && !props.expanded);

const domainCount = computed(() => props.story.unique_domains ?? props.story.domains?.length ?? 0);
const articleCount = computed(() => props.story.number_of_titles ?? props.story.articles?.length ?? 0);

function cleanSummaryRefs(text: string): string {
    return text.replace(/\[([^\]]+)#\d+\]/g, '').trim();
}

const cleanSummary = computed(() => cleanSummaryRefs(props.story.short_summary));

function handleClick() {
    if (isBlurred.value) {
        revealed.value = true;

        return;
    }

    emit('toggle');
}
</script>

<template>
    <article
        :class="[
            'group cursor-pointer border-b border-gray-100 transition-colors dark:border-gray-800/50',
            expanded ? 'bg-gray-50/50 dark:bg-gray-800/20' : 'hover:bg-gray-50/30 dark:hover:bg-gray-800/10',
            selected ? 'ring-2 ring-inset ring-blue-400/50 dark:ring-blue-500/40' : '',
        ]"
        @click="handleClick"
    >
        <div class="relative px-4 py-4 sm:px-6">
            <div
                v-if="isBlurred"
                class="absolute inset-0 z-10 flex items-center justify-center backdrop-blur-md"
            >
                <div class="rounded-lg bg-white/80 px-4 py-2 text-center dark:bg-gray-900/80">
                    <p class="text-xs text-gray-500 dark:text-gray-400">Filtered content</p>
                    <p class="mt-0.5 text-[10px] text-gray-400 dark:text-gray-500">
                        {{ story._matchedKeywords?.join(', ') }}
                    </p>
                    <p class="mt-1 text-xs text-blue-500">Click to reveal</p>
                </div>
            </div>

            <div class="flex items-start gap-4">
                <div class="min-w-0 flex-1">
                    <div class="mb-1 flex items-center gap-2">
                        <span v-if="story.emoji" class="text-base">{{ story.emoji }}</span>
                        <span class="text-xs font-medium text-gray-500 uppercase dark:text-gray-400">
                            {{ story.category }}
                        </span>
                        <span class="text-xs text-gray-400 dark:text-gray-600">&middot;</span>
                        <span class="text-xs text-gray-400 dark:text-gray-500">
                            {{ domainCount }} sources
                        </span>
                        <span
                            v-if="read"
                            class="ml-auto text-[10px] text-gray-300 uppercase tracking-wider dark:text-gray-700"
                        >
                            read
                        </span>
                    </div>

                    <h2
                        :class="[
                            'mb-2 text-base leading-snug font-semibold',
                            read
                                ? 'text-gray-500 dark:text-gray-500'
                                : 'text-gray-900 dark:text-gray-100',
                        ]"
                    >
                        {{ story.title }}
                    </h2>

                    <p class="line-clamp-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                        {{ cleanSummary }}
                    </p>
                </div>

                <img
                    v-if="story.primary_image?.url && !expanded"
                    :src="story.primary_image.url"
                    :alt="story.primary_image.caption || story.title"
                    class="h-20 w-28 flex-shrink-0 rounded-lg object-cover sm:h-24 sm:w-36"
                    loading="lazy"
                />
            </div>

            <div v-if="!expanded" class="mt-2 flex items-center gap-3">
                <div class="flex -space-x-1.5">
                    <img
                        v-for="(domain, i) in (story.domains ?? []).slice(0, 5)"
                        :key="domain.name"
                        :src="domain.favicon"
                        :alt="domain.name"
                        class="h-4 w-4 rounded-full border border-white bg-white dark:border-gray-800 dark:bg-gray-800"
                        :style="{ zIndex: 5 - i }"
                        loading="lazy"
                    />
                </div>
                <span class="text-xs text-gray-400 dark:text-gray-500">
                    {{ articleCount }} articles
                </span>
            </div>
        </div>

        <Transition name="story-expand">
            <StoryExpanded v-if="expanded" :story="story" />
        </Transition>
    </article>
</template>
