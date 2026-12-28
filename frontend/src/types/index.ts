export interface TranslationRecord {
  id: string;
  gestureLabel: string;
  englishText: string;
  tamilText: string;
  confidence: number;
  language: 'English' | 'Tamil' | 'Both';
  timestamp: string;
}

export interface GestureLesson {
  id: string;
  name: string;
  tamilName: string;
  category: 'Greetings' | 'Common Phrases' | 'Numbers' | 'Emergency';
  difficulty: 'Beginner' | 'Intermediate';
  description: string;
  handShapeHint: string;
}

export interface UserProfile {
  fullName: string;
  email: string;
  preferredOutput: 'English' | 'Tamil' | 'Both';
  speechRate: number;
  highContrast: boolean;
}
