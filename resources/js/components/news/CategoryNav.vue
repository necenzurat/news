<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
    DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import type { KiteCategory } from '@/types/news';

const CORE_SLUGS = ['world', 'usa', 'business', 'technology', 'science', 'sports', 'gaming', 'onthisday'];

const props = defineProps<{
    categories: KiteCategory[];
    activeSlug: string;
}>();

const emit = defineEmits<{
    select: [slug: string];
}>();

const search = ref('');
const dropdownOpen = ref(false);

const coreCategories = computed(() => props.categories.filter((c) => CORE_SLUGS.includes(c.slug)));

const communityCategories = computed(() => props.categories.filter((c) => !CORE_SLUGS.includes(c.slug)));

const filteredCommunity = computed(() => {
    const q = search.value.toLowerCase().trim();

    if (!q) {
        return communityCategories.value;
    }

    return communityCategories.value.filter((c) => c.name.toLowerCase().includes(q));
});

const activeCommunityName = computed(() => {
    if (!props.activeSlug) {
        return null;
    }

    const cat = communityCategories.value.find((c) => c.slug === props.activeSlug);

    return cat?.name ?? null;
});

function selectCommunity(slug: string) {
    dropdownOpen.value = false;
    search.value = '';
    emit('select', slug);
}

watch(dropdownOpen, (open) => {
    if (!open) {
        search.value = '';
    }
});
</script>

<template>
    <nav class="border-b border-gray-200 dark:border-gray-700/50" aria-label="News categories">
        <div class="flex items-center gap-1 px-4 py-2 sm:px-6">
            <div class="scrollbar-thin flex min-w-0 gap-1 overflow-x-auto">
                <button
                    v-for="cat in coreCategories"
                    :key="cat.slug"
                    :class="[
                        'whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                        activeSlug === cat.slug
                            ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
                            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200',
                    ]"
                    @click="emit('select', cat.slug)"
                >
                    {{ cat.name }}
                </button>
            </div>

            <div
                v-if="communityCategories.length > 0"
                class="mx-1 h-5 flex-shrink-0 border-l border-gray-200 dark:border-gray-700"
            />

            <DropdownMenu v-if="communityCategories.length > 0" v-model:open="dropdownOpen">
                <DropdownMenuTrigger as-child>
                    <button
                        :class="[
                            'flex flex-shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                            activeCommunityName
                                ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
                                : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200',
                        ]"
                    >
                        {{ activeCommunityName ?? 'More' }}
                        <svg
                            class="h-3.5 w-3.5 transition-transform"
                            :class="{ 'rotate-180': dropdownOpen }"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                        >
                            <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
                        </svg>
                    </button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="start" class="w-64">
                    <div class="px-2 py-1.5">
                        <input
                            v-model="search"
                            type="text"
                            placeholder="Search categories..."
                            class="w-full rounded-md border border-gray-200 bg-transparent px-2.5 py-1.5 text-sm placeholder-gray-400 focus:border-gray-400 focus:outline-none dark:border-gray-700 dark:placeholder-gray-500 dark:focus:border-gray-500"
                            @keydown.stop
                        />
                    </div>

                    <DropdownMenuSeparator />

                    <div class="max-h-64 overflow-y-auto">
                        <DropdownMenuLabel v-if="filteredCommunity.length === 0" class="text-center text-xs text-gray-400">
                            No categories found
                        </DropdownMenuLabel>

                        <DropdownMenuItem
                            v-for="cat in filteredCommunity"
                            :key="cat.slug"
                            :class="[
                                'cursor-pointer text-sm',
                                activeSlug === cat.slug ? 'font-semibold' : '',
                            ]"
                            @click="selectCommunity(cat.slug)"
                        >
                            <span class="truncate">{{ cat.name }}</span>
                            <span
                                v-if="activeSlug === cat.slug"
                                class="ml-auto flex-shrink-0 text-xs text-gray-400"
                            >
                                ●
                            </span>
                        </DropdownMenuItem>
                    </div>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    </nav>
</template>
