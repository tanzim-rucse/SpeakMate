export const API_BASE = 'http://192.168.0.195:8000';
export const AGORA_APP_ID = '6f9b2d8ed60d46ba89afe81c37cc9150';

export type User = {
    id: number;
    name: string;
    email: string;
    level: 'beginner' | 'intermediate' | 'ielts';
    gender: 'male' | 'female' | 'other';
    gender_pref: 'anyone' | 'male' | 'female';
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