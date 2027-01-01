export const API_BASE = 'https://speakmate-api.onrender.com';
export const AGORA_APP_ID = '6f9b2d8ed60d46ba89afe81c37cc9150';

export type User = {
    id: number;
    name: string;
    email: string;
    level: 'beginner' | 'intermediate' | 'ielts';
    gender: 'male' | 'female' | 'other';
    gender_pref: 'anyone' | 'male' | 'female';
    avatar_url?: string | null;
};

let currentUser: User | null = null;
export const getUser = () => currentUser;
export const setUser = (u: User | null) => {
    currentUser = u;
};

export const CUE_CARDS = [
    {
        topic: 'Describe a skill you recently learned',
        prompts: ['What the skill is', 'How you learned it', 'Why it is useful to you'],
    },
    {
        topic: 'Describe a memorable journey you took',
        prompts: ['Where you went', 'Who you went with', 'Why it was memorable'],
    },
    {
        topic: 'Describe a book or movie that inspired you',
        prompts: ['What it is about', 'When you watched/read it', 'What lesson you learned'],
    },
    {
        topic: 'Describe your favorite place to study or relax',
        prompts: ['Where it is located', 'What it looks like', 'Why you like spending time there'],
    },
];




export const VOCABULARY = [
    { word: 'Articulate', meaning: 'Able to express ideas clearly', example: 'She gave an articulate answer.' },
    { word: 'Elaborate', meaning: 'To explain in more detail', example: 'Could you elaborate on that point?' },
    { word: 'Perspective', meaning: 'A particular way of viewing things', example: 'From my perspective, it is useful.' },
    { word: 'Significant', meaning: 'Important or large enough to notice', example: 'It had a significant impact on me.' },
    { word: 'Consequently', meaning: 'As a result', example: 'I missed the bus; consequently, I was late.' },
    { word: 'Nevertheless', meaning: 'In spite of that', example: 'It was hard; nevertheless, I finished it.' },
    { word: 'Enthusiastic', meaning: 'Showing great excitement', example: 'He is enthusiastic about football.' },
    { word: 'Overwhelming', meaning: 'Very great or strong', example: 'The response was overwhelming.' },
];