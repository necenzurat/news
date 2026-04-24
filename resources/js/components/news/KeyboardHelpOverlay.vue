<script setup lang="ts">
defineProps<{
    open: boolean;
}>();

const emit = defineEmits<{
    close: [];
}>();

const shortcuts = [
    { keys: ['j'], description: 'Next story' },
    { keys: ['k'], description: 'Previous story' },
    { keys: ['Enter', 'Space'], description: 'Expand / collapse story' },
    { keys: ['?'], description: 'Toggle this help' },
    { keys: ['Esc'], description: 'Close overlay' },
];
</script>

<template>
    <Teleport to="body">
        <Transition name="fade">
            <div
                v-if="open"
                class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
                @click.self="emit('close')"
                @keydown.escape="emit('close')"
            >
                <div class="mx-4 w-full max-w-sm rounded-xl bg-white p-6 shadow-2xl dark:bg-gray-900">
                    <div class="mb-4 flex items-center justify-between">
                        <h2 class="text-base font-semibold text-gray-900 dark:text-gray-100">Keyboard Shortcuts</h2>
                        <button
                            class="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-300"
                            @click="emit('close')"
                        >
                            <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
                            </svg>
                        </button>
                    </div>
                    <div class="space-y-2">
                        <div
                            v-for="shortcut in shortcuts"
                            :key="shortcut.description"
                            class="flex items-center justify-between py-1"
                        >
                            <span class="text-sm text-gray-600 dark:text-gray-400">{{ shortcut.description }}</span>
                            <div class="flex gap-1">
                                <kbd
                                    v-for="key in shortcut.keys"
                                    :key="key"
                                    class="rounded border border-gray-300 bg-gray-100 px-2 py-0.5 text-xs font-mono text-gray-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300"
                                >
                                    {{ key }}
                                </kbd>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.15s ease;
}
.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}
</style>
