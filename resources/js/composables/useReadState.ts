import { ref } from 'vue';

const STORAGE_KEY = 'news-read-stories';

interface ReadEntry {
    key: string;
    timestamp: number;
}

function loadReadStories(): Map<string, number> {
    if (typeof window === 'undefined') {
return new Map();
}

    try {
        const raw = localStorage.getItem(STORAGE_KEY);

        if (!raw) {
return new Map();
}

        const entries: ReadEntry[] = JSON.parse(raw);

        return new Map(entries.map((e) => [e.key, e.timestamp]));
    } catch {
        return new Map();
    }
}

function saveReadStories(map: Map<string, number>): void {
    if (typeof window === 'undefined') {
return;
}

    const entries: ReadEntry[] = [];
    const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;

    for (const [key, timestamp] of map) {
        if (timestamp > cutoff) {
            entries.push({ key, timestamp });
        }
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function storyKey(category: string, clusterNumber: number): string {
    return `${category}:${clusterNumber}`;
}

const readMap = ref(loadReadStories());
const version = ref(0);

export function useReadState() {
    function isRead(category: string, clusterNumber: number): boolean {
        void version.value;

        return readMap.value.has(storyKey(category, clusterNumber));
    }

    function markRead(category: string, clusterNumber: number): void {
        readMap.value.set(storyKey(category, clusterNumber), Date.now());
        saveReadStories(readMap.value);
        version.value++;
    }

    function markAllRead(category: string, clusterNumbers: number[]): void {
        const now = Date.now();

        for (const num of clusterNumbers) {
            readMap.value.set(storyKey(category, num), now);
        }

        saveReadStories(readMap.value);
        version.value++;
    }

    function unreadCount(category: string, clusterNumbers: number[]): number {
        void version.value;

        return clusterNumbers.filter((num) => !readMap.value.has(storyKey(category, num))).length;
    }

    function clearAll(): void {
        readMap.value.clear();
        saveReadStories(readMap.value);
        version.value++;
    }

    return {
        isRead,
        markRead,
        markAllRead,
        unreadCount,
        clearAll,
        version,
    };
}
