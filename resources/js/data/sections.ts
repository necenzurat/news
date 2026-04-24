export interface SectionConfig {
    id: string;
    name: string;
    enabled: boolean;
    order: number;
}

export const defaultSections: SectionConfig[] = [
    { id: 'summary', name: 'Summary', enabled: true, order: 1 },
    { id: 'primary_image', name: 'Primary Image', enabled: true, order: 2 },
    { id: 'talking_points', name: 'Key Points', enabled: true, order: 3 },
    { id: 'did_you_know', name: 'Did You Know', enabled: true, order: 4 },
    { id: 'quote', name: 'Quote', enabled: true, order: 5 },
    { id: 'perspectives', name: 'Perspectives', enabled: true, order: 6 },
    { id: 'historical_background', name: 'Background', enabled: true, order: 7 },
    { id: 'international_reactions', name: 'International Reactions', enabled: true, order: 8 },
    { id: 'technical_details', name: 'Technical Details', enabled: true, order: 9 },
    { id: 'business_angle', name: 'Business Angle', enabled: true, order: 10 },
    { id: 'industry_impact', name: 'Industry Impact', enabled: true, order: 11 },
    { id: 'scientific_significance', name: 'Scientific Significance', enabled: true, order: 12 },
    { id: 'humanitarian_impact', name: 'Humanitarian Impact', enabled: true, order: 13 },
    { id: 'timeline', name: 'Timeline', enabled: true, order: 14 },
    { id: 'qna', name: 'Q&A', enabled: true, order: 15 },
    { id: 'secondary_image', name: 'Secondary Image', enabled: true, order: 16 },
    { id: 'sources', name: 'Sources', enabled: true, order: 17 },
];
