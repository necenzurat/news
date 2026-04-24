import { onMounted, onUnmounted, ref } from 'vue';

const selectedIndex = ref(-1);
const showHelp = ref(false);

export function useKeyboardNav(options: {
    totalStories: () => number;
    onToggle: (index: number) => void;
}) {
    function handleKeydown(e: KeyboardEvent): void {
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
            return;
        }

        const total = options.totalStories();

        switch (e.key) {
            case 'j':
                e.preventDefault();
                selectedIndex.value = Math.min(selectedIndex.value + 1, total - 1);
                scrollToSelected();
                break;
            case 'k':
                e.preventDefault();
                selectedIndex.value = Math.max(selectedIndex.value - 1, 0);
                scrollToSelected();
                break;
            case 'Enter':
            case ' ':
                if (selectedIndex.value >= 0) {
                    e.preventDefault();
                    options.onToggle(selectedIndex.value);
                }

                break;
            case '?':
                e.preventDefault();
                showHelp.value = !showHelp.value;
                break;
            case 'Escape':
                if (showHelp.value) {
                    e.preventDefault();
                    showHelp.value = false;
                }

                break;
        }
    }

    function scrollToSelected(): void {
        const el = document.querySelector(`[data-story-index="${selectedIndex.value}"]`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function resetSelection(): void {
        selectedIndex.value = -1;
    }

    onMounted(() => {
        document.addEventListener('keydown', handleKeydown);
    });

    onUnmounted(() => {
        document.removeEventListener('keydown', handleKeydown);
    });

    return {
        selectedIndex,
        showHelp,
        resetSelection,
    };
}
