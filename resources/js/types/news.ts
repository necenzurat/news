export interface KiteCategory {
    name: string;
    slug: string;
    file: string;
}

export interface Article {
    title: string;
    link: string;
    domain: string;
    date: string;
    author?: string | null;
    image?: string;
    image_caption?: string;
}

export interface Domain {
    name: string;
    favicon?: string;
}

export interface Perspective {
    text: string;
    sources: { name: string; url: string }[];
}

export interface TimelineEvent {
    date: string;
    date_iso?: string;
    content: string;
}

export interface QnA {
    question: string;
    answer: string;
}

export interface StoryImage {
    url: string;
    caption: string;
    credit?: string;
}

export interface Story {
    cluster_number: number;
    unique_domains?: number;
    number_of_titles?: number;
    category: string;
    title: string;
    short_summary: string;
    did_you_know?: string | null;
    talking_points?: string[] | null;
    quote?: string | null;
    quote_author?: string | null;
    quote_source_url?: string | null;
    quote_source_domain?: string | null;
    location?: string | null;
    perspectives?: Perspective[] | null;
    emoji?: string | null;
    historical_background?: string | null;
    international_reactions?: string[] | null;
    humanitarian_impact?: string | null;
    economic_implications?: string | null;
    timeline?: TimelineEvent[] | null;
    future_outlook?: string | null;
    key_players?: string[] | null;
    technical_details?: string[] | null;
    business_angle_text?: string | null;
    business_angle_points?: string[] | null;
    scientific_significance?: string[] | null;
    industry_impact?: string[] | null;
    suggested_qna?: QnA[] | null;
    primary_image?: StoryImage | null;
    secondary_image?: StoryImage | null;
    articles: Article[];
    domains?: Domain[];
}

export interface CategoryData {
    category: string;
    timestamp: number;
    read: number;
    clusters: Story[];
}
