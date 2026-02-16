export interface Call {
  id: string;
  title: string;
  contactName: string;
  contactRole?: string;
  date: string;
  duration: number;
  status: 'scheduled' | 'active' | 'completed';
  transcript?: string[];
  summary?: string;
  suggestions?: string[];
  prepNotes?: string;
  keyPoints?: string[];
}

export interface AIResponse {
  suggestions: string[];
  sentiment: 'positive' | 'neutral' | 'negative';
  confidence: number;
}