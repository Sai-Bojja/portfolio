import profileData from '../content/profile.json';

// Types for the content
export interface ProjectData {
    id: string;
    name: string;
    videoUrl: string;
    description: string;
    techStack: string[];
    order?: number;
    codeSnippet?: string;
}

export interface ProfileData {
    profile: {
        role: string;
        specialization: string;
        description: string;
        contact: {
            location: string;
            phone: string;
            email: string;
            linkedin: string;
            github: string;
        };
        objective: string;
    };
    skills: Record<string, string[]>;
    experience: Array<{
        company: string;
        role: string;
        duration: string;
        location: string;
        highlights: string[];
    }>;
    education: Array<{
        school: string;
        degree: string;
        year: string;
        gpa: string;
    }>;
}

// Helper to load all projects from src/content/projects/*.json
export const loadProjects = (): ProjectData[] => {
    const modules = import.meta.glob('../content/projects/*.json', { eager: true });

    return Object.values(modules).map((mod: any) => {
        // Ensure default export or the object itself is returned
        return mod.default || mod;
    }).sort((a: any, b: any) => (a.order || 99) - (b.order || 99));
};

export const loadProfile = (): ProfileData => {
    return profileData as ProfileData;
};
