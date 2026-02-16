import { AIResponse } from '../types';

const API_ENDPOINT = '/api/ai';

export const getSuggestions = async (context: string): Promise<string[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const suggestions = [
        "Ask about their current challenges with remote collaboration",
        "Mention the new feature release scheduled for next week",
        "Suggest scheduling a follow-up demo with the technical team",
        "Acknowledge their concern about pricing and offer the startup discount",
        "Share a relevant case study from a similar company",
        "Probe for timeline constraints on their end",
        "Clarify the decision-making process and stakeholders involved"
      ];
      resolve(suggestions.slice(0, 3));
    }, 800);
  });
};

export const generateSummary = async (transcript: string[]): Promise<string> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve("Discussed project timeline and budget constraints. Client expressed interest in premium tier but needs approval from CTO. Agreed to send proposal by Friday.");
    }, 1000);
  });
};

export const analyzeSentiment = async (text: string): Promise<AIResponse['sentiment']> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve('positive');
    }, 500);
  });
};