<script setup lang="ts">
import { computed } from 'vue';
import { useSectionVisibility } from '@/composables/useSectionVisibility';
import type { Story } from '@/types/news';

const props = defineProps<{
    story: Story;
}>();

const { getOrderedVisibleIds } = useSectionVisibility();

const visibleSections = computed(() => new Set(getOrderedVisibleIds()));
const sectionOrder = computed(() => getOrderedVisibleIds());

function show(id: string): boolean {
    return visibleSections.value.has(id);
}

function cleanRefs(text: string): string {
    return text.replace(/\[([^\]]+)#\d+\]/g, '').trim();
}

const cleanTalkingPoints = computed(() =>
    (props.story.talking_points ?? []).map((p) => cleanRefs(p)),
);
const cleanReactions = computed(() =>
    (props.story.international_reactions ?? []).map((r) => cleanRefs(r)),
);
const cleanTechDetails = computed(() =>
    (props.story.technical_details ?? []).map((d) => cleanRefs(d)),
);
const cleanBusinessPoints = computed(() =>
    (props.story.business_angle_points ?? []).map((b) => cleanRefs(b)),
);
const cleanIndustryImpact = computed(() =>
    (props.story.industry_impact ?? []).map((i) => cleanRefs(i)),
);
const cleanScientific = computed(() =>
    (props.story.scientific_significance ?? []).map((s) => cleanRefs(s)),
);

const hasTimeline = computed(() => (props.story.timeline?.length ?? 0) > 0);
const hasPerspectives = computed(() => (props.story.perspectives?.length ?? 0) > 0);
const hasQnA = computed(() => (props.story.suggested_qna?.length ?? 0) > 0);

</script>

<template>
    <div class="px-4 pb-5 sm:px-6" @click.stop>
        <template v-for="sectionId in sectionOrder" :key="sectionId">
            <!-- Primary Image -->
            <div v-if="sectionId === 'primary_image' && show('primary_image') && story.primary_image?.url" class="mb-4 overflow-hidden rounded-lg">
                <img
                    :src="story.primary_image.url"
                    :alt="story.primary_image.caption || story.title"
                    class="w-full max-h-80 object-cover"
                    loading="lazy"
                />
                <p v-if="story.primary_image.caption" class="mt-1.5 text-xs text-gray-500 dark:text-gray-400 italic">
                    {{ story.primary_image.caption }}
                </p>
            </div>

            <!-- Summary -->
            <div v-if="sectionId === 'summary' && show('summary')" class="mb-4">
                <p class="text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                    {{ cleanRefs(story.short_summary) }}
                </p>
            </div>

            <!-- Talking Points -->
            <div v-if="sectionId === 'talking_points' && show('talking_points') && cleanTalkingPoints.length > 0" class="mb-4">
                <h3 class="mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide dark:text-gray-400">Key Points</h3>
                <ul class="space-y-1.5">
                    <li
                        v-for="(point, i) in cleanTalkingPoints"
                        :key="i"
                        class="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400"
                    >
                        <span class="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gray-400 dark:bg-gray-500" />
                        <span>{{ point }}</span>
                    </li>
                </ul>
            </div>

            <!-- Did You Know -->
            <div v-if="sectionId === 'did_you_know' && show('did_you_know') && story.did_you_know" class="mb-4 rounded-lg bg-amber-50 p-3 dark:bg-amber-900/20">
                <h3 class="mb-1 text-xs font-semibold text-amber-700 uppercase tracking-wide dark:text-amber-400">Did You Know</h3>
                <p class="text-sm text-amber-800 dark:text-amber-300">{{ cleanRefs(story.did_you_know) }}</p>
            </div>

            <!-- Quote -->
            <div v-if="sectionId === 'quote' && show('quote') && story.quote" class="mb-4 border-l-2 border-gray-300 pl-4 dark:border-gray-600">
                <p class="text-sm text-gray-700 italic dark:text-gray-300">"{{ story.quote }}"</p>
                <p v-if="story.quote_author" class="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    &mdash; {{ story.quote_author }}
                </p>
            </div>

            <!-- Perspectives -->
            <div v-if="sectionId === 'perspectives' && show('perspectives') && hasPerspectives" class="mb-4">
                <h3 class="mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide dark:text-gray-400">Perspectives</h3>
                <div class="space-y-2">
                    <div
                        v-for="(perspective, i) in story.perspectives"
                        :key="i"
                        class="rounded-lg bg-gray-50 p-3 dark:bg-gray-800/50"
                    >
                        <p class="text-sm text-gray-700 dark:text-gray-300">{{ cleanRefs(perspective.text) }}</p>
                        <div v-if="perspective.sources?.length" class="mt-1.5 flex flex-wrap gap-1.5">
                            <a
                                v-for="src in perspective.sources"
                                :key="src.url"
                                :href="src.url"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="text-xs text-blue-600 hover:underline dark:text-blue-400"
                                @click.stop
                            >
                                {{ src.name }}
                            </a>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Historical Background -->
            <div v-if="sectionId === 'historical_background' && show('historical_background') && story.historical_background" class="mb-4">
                <h3 class="mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide dark:text-gray-400">Background</h3>
                <p class="text-sm text-gray-600 dark:text-gray-400">{{ cleanRefs(story.historical_background) }}</p>
            </div>

            <!-- International Reactions -->
            <div v-if="sectionId === 'international_reactions' && show('international_reactions') && cleanReactions.length > 0" class="mb-4">
                <h3 class="mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide dark:text-gray-400">International Reactions</h3>
                <ul class="space-y-1.5">
                    <li
                        v-for="(reaction, i) in cleanReactions"
                        :key="i"
                        class="text-sm text-gray-600 dark:text-gray-400"
                    >
                        {{ reaction }}
                    </li>
                </ul>
            </div>

            <!-- Technical Details -->
            <div v-if="sectionId === 'technical_details' && show('technical_details') && cleanTechDetails.length > 0" class="mb-4">
                <h3 class="mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide dark:text-gray-400">Technical Details</h3>
                <ul class="space-y-1.5">
                    <li
                        v-for="(detail, i) in cleanTechDetails"
                        :key="i"
                        class="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400"
                    >
                        <span class="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gray-400 dark:bg-gray-500" />
                        <span>{{ detail }}</span>
                    </li>
                </ul>
            </div>

            <!-- Business Angle -->
            <div v-if="sectionId === 'business_angle' && show('business_angle') && cleanBusinessPoints.length > 0" class="mb-4">
                <h3 class="mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide dark:text-gray-400">Business Angle</h3>
                <ul class="space-y-1.5">
                    <li
                        v-for="(point, i) in cleanBusinessPoints"
                        :key="i"
                        class="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400"
                    >
                        <span class="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gray-400 dark:bg-gray-500" />
                        <span>{{ point }}</span>
                    </li>
                </ul>
            </div>

            <!-- Industry Impact -->
            <div v-if="sectionId === 'industry_impact' && show('industry_impact') && cleanIndustryImpact.length > 0" class="mb-4">
                <h3 class="mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide dark:text-gray-400">Industry Impact</h3>
                <ul class="space-y-1.5">
                    <li
                        v-for="(impact, i) in cleanIndustryImpact"
                        :key="i"
                        class="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400"
                    >
                        <span class="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gray-400 dark:bg-gray-500" />
                        <span>{{ impact }}</span>
                    </li>
                </ul>
            </div>

            <!-- Scientific Significance -->
            <div v-if="sectionId === 'scientific_significance' && show('scientific_significance') && cleanScientific.length > 0" class="mb-4">
                <h3 class="mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide dark:text-gray-400">Scientific Significance</h3>
                <ul class="space-y-1.5">
                    <li
                        v-for="(sig, i) in cleanScientific"
                        :key="i"
                        class="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400"
                    >
                        <span class="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gray-400 dark:bg-gray-500" />
                        <span>{{ sig }}</span>
                    </li>
                </ul>
            </div>

            <!-- Humanitarian Impact -->
            <div v-if="sectionId === 'humanitarian_impact' && show('humanitarian_impact') && story.humanitarian_impact" class="mb-4">
                <h3 class="mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide dark:text-gray-400">Humanitarian Impact</h3>
                <p class="text-sm text-gray-600 dark:text-gray-400">{{ cleanRefs(story.humanitarian_impact) }}</p>
            </div>

            <!-- Timeline -->
            <div v-if="sectionId === 'timeline' && show('timeline') && hasTimeline" class="mb-4">
                <h3 class="mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide dark:text-gray-400">Timeline</h3>
                <div class="relative space-y-3 border-l-2 border-gray-200 pl-4 dark:border-gray-700">
                    <div v-for="(event, i) in story.timeline" :key="i" class="relative">
                        <span class="absolute -left-[1.3rem] top-1.5 h-2 w-2 rounded-full bg-gray-400 dark:bg-gray-500" />
                        <p class="text-xs font-medium text-gray-500 dark:text-gray-400">{{ event.date }}</p>
                        <p class="text-sm text-gray-600 dark:text-gray-400">{{ cleanRefs(event.content) }}</p>
                    </div>
                </div>
            </div>

            <!-- Q&A -->
            <div v-if="sectionId === 'qna' && show('qna') && hasQnA" class="mb-4">
                <h3 class="mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide dark:text-gray-400">Q&amp;A</h3>
                <div class="space-y-3">
                    <div v-for="(qa, i) in story.suggested_qna" :key="i">
                        <p class="text-sm font-medium text-gray-700 dark:text-gray-300">{{ qa.question }}</p>
                        <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">{{ cleanRefs(qa.answer) }}</p>
                    </div>
                </div>
            </div>

            <!-- Secondary Image -->
            <div v-if="sectionId === 'secondary_image' && show('secondary_image') && story.secondary_image?.url" class="mb-4 overflow-hidden rounded-lg">
                <img
                    :src="story.secondary_image.url"
                    :alt="story.secondary_image.caption || ''"
                    class="w-full max-h-64 object-cover"
                    loading="lazy"
                />
                <p v-if="story.secondary_image.caption" class="mt-1.5 text-xs text-gray-500 dark:text-gray-400 italic">
                    {{ story.secondary_image.caption }}
                </p>
            </div>

            <!-- Sources -->
            <div v-if="sectionId === 'sources' && show('sources')" class="mt-4 border-t border-gray-100 pt-3 dark:border-gray-700/50">
                <h3 class="mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide dark:text-gray-400">
                    Sources ({{ story.articles?.length ?? 0 }})
                </h3>
                <div class="grid gap-1.5 sm:grid-cols-2">
                    <a
                        v-for="article in story.articles?.slice(0, 12)"
                        :key="article.link"
                        :href="article.link"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="group/link flex items-center gap-2 rounded-md p-1.5 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800/50"
                        @click.stop
                    >
                        <img
                            v-if="story.domains?.find((d) => d.name === article.domain)?.favicon"
                            :src="story.domains?.find((d) => d.name === article.domain)?.favicon"
                            :alt="article.domain"
                            class="h-4 w-4 flex-shrink-0 rounded"
                            loading="lazy"
                        />
                        <span class="truncate text-xs text-gray-600 group-hover/link:text-blue-600 dark:text-gray-400 dark:group-hover/link:text-blue-400">
                            {{ article.title }}
                        </span>
                        <span class="flex-shrink-0 text-xs text-gray-400 dark:text-gray-600">
                            {{ article.domain }}
                        </span>
                    </a>
                </div>
                <button
                    v-if="(story.articles?.length ?? 0) > 12"
                    class="mt-2 text-xs text-blue-600 hover:underline dark:text-blue-400"
                    @click.stop
                >
                    Show all {{ story.articles.length }} sources
                </button>
            </div>
        </template>
    </div>
</template>
