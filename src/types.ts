export interface UserProfile {
  name: string;
  professionalBackground: string;
  skills: string[];
  areasOfInterest: string[];
  education: string[];
  experience: {
    role: string;
    company: string;
    period: string;
    highlights: string[];
  }[];
  projects: {
    name: string;
    techStack: string[];
    description: string;
  }[];
  certifications: string[];
  previousInterviewNotes: string;
}

export interface StarStory {
  id: string;
  title: string;
  situation: string;
  task: string;
  action: string;
  result: string;
  skillsInvolved: string[];
  category: 'Technical' | 'Behavioral' | 'Leadership' | 'Problem Solving' | 'Other';
}

export interface CopilotResponse {
  question: string;
  category: string;
  confidenceScore: number;
  answers: {
    quick: string;
    detailed: string;
    star: string;
    recruiter: string;
    deepDive: string;
  };
  followUps: {
    question: string;
    suggestedAnswer: string;
    keywords: string[];
  }[];
  coachFeedback: {
    missingPoints: string[];
    betterWording: string[];
    strongerExamples: string[];
    confidenceRating: number; // 1-100
    communicationScore: number; // 1-100
  };
  keywordsToMention: string[];
}

export interface InterviewSession {
  id: string;
  title: string;
  date: string;
  role: string;
  company: string;
  logs: {
    id: string;
    timestamp: string;
    question: string;
    response: CopilotResponse;
  }[];
}

export interface AppSettings {
  voiceSpeedSpeed: number; // For speech synthesis
  modelName: string;
  temperature: number;
  continuousListening: boolean;
  voiceSynthesisEnabled: boolean;
  customSystemPrompt: string;
}
