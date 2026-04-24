import { ref, watch } from 'vue';
import type { SectionConfig } from '@/data/sections';
import { defaultSections } from '@/data/sections';

const STORAGE_KEY = 'news-sections';

function loadSections(): SectionConfig[] {
    if (typeof window === 'undefined') {
return defaultSections.map((s) => ({ ...s }));
}

    try {
        const raw = localStorage.getItem(STORAGE_KEY);

        if (!raw) {
return defaultSections.map((s) => ({ ...s }));
}

        const stored: SectionConfig[] = JSON.parse(raw);
        const storedIds = new Set(stored.map((s) => s.id));
        const merged = [...stored];

        for (const def of defaultSections) {
            if (!storedIds.has(def.id)) {
                merged.push({ ...def, order: merged.length + 1 });
            }
        }

        return merged.sort((a, b) => a.order - b.order);
    } catch {
        return defaultSections.map((s) => ({ ...s }));
    }
}

function saveSections(sections: SectionConfig[]): void {
    if (typeof window === 'undefined') {
return;
}

    localStorage.setItem(STORAGE_KEY, JSON.stringify(sections));
}

const sections = ref<SectionConfig[]>(loadSections());

export function useSectionVisibility() {
    watch(sections, (val) => saveSections(val), { deep: true });

    function isVisible(id: string): boolean {
        const section = sections.value.find((s) => s.id === id);

        return section?.enabled ?? true;
    }

    function toggle(id: string): void {
        if (id === 'sources') {
return;
}

        const section = sections.value.find((s) => s.id === id);

        if (section) {
section.enabled = !section.enabled;
}
    }

    function setEnabled(id: string, enabled: boolean): void {
        if (id === 'sources' && !enabled) {
return;
}

        const section = sections.value.find((s) => s.id === id);

        if (section) {
section.enabled = enabled;
}
    }

    function moveSection(id: string, direction: 'up' | 'down'): void {
        const idx = sections.value.findIndex((s) => s.id === id);

        if (idx < 0) {
return;
}

        const targetIdx = direction === 'up' ? idx - 1 : idx + 1;

        if (targetIdx < 0 || targetIdx >= sections.value.length) {
return;
}

        const temp = sections.value[idx];
        sections.value[idx] = sections.value[targetIdx];
        sections.value[targetIdx] = temp;

        sections.value.forEach((s, i) => (s.order = i + 1));
    }

    function setOrder(ids: string[]): void {
        const byId = new Map(sections.value.map((s) => [s.id, s]));
        const reordered: SectionConfig[] = [];

        for (const id of ids) {
            const section = byId.get(id);

            if (section) {
reordered.push(section);
}
        }

        for (const section of sections.value) {
            if (!ids.includes(section.id)) {
reordered.push(section);
}
        }

        reordered.forEach((s, i) => (s.order = i + 1));
        sections.value = reordered;
    }

    function reset(): void {
        sections.value = defaultSections.map((s) => ({ ...s }));
    }

    function getOrderedVisibleIds(): string[] {
        return sections.value.filter((s) => s.enabled).map((s) => s.id);
    }

    return {
        sections,
        isVisible,
        toggle,
        setEnabled,
        moveSection,
        setOrder,
        reset,
        getOrderedVisibleIds,
    };
}
