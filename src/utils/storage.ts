import AsyncStorage from '@react-native-async-storage/async-storage';
import { Call } from '../types';

const CALLS_KEY = '@calls';
const INITIALIZED_KEY = '@initialized';

const demoCalls: Call[] = [
  {
    id: '1',
    title: 'Quarterly Review with Marketing',
    contactName: 'Sarah Chen',
    contactRole: 'Marketing Director',
    date: new Date(Date.now() - 86400000).toISOString(),
    duration: 1800,
    status: 'completed',
    transcript: [
      "Hi Sarah, thanks for joining the call today.",
      "Of course! I've been looking forward to discussing Q4 results.",
      "Great. First, I wanted to congratulate the team on exceeding lead targets by 15%.",
      "Yes, the new campaign really resonated with our audience.",
      "However, we're seeing some concerns about the budget allocation for next quarter."
    ],
    summary: "Reviewed Q4 performance with 15% lead growth. Discussed budget constraints for Q1 and need to optimize ad spend. Sarah will provide revised projections by Friday.",
    keyPoints: ["15% lead growth achieved", "Budget concerns for Q1", "Revised projections due Friday", "Consider reducing LinkedIn spend"],
    suggestions: ["Ask about specific ROI metrics", "Propose phased budget approach"],
    prepNotes: "Review Q4 numbers, prepare budget alternatives"
  },
  {
    id: '2',
    title: 'Client Onboarding: TechStart Inc',
    contactName: 'Marcus Johnson',
    contactRole: 'CTO',
    date: new Date(Date.now() - 172800000).toISOString(),
    duration: 2400,
    status: 'completed',
    transcript: [
      "Welcome to the platform, Marcus. Let's get your team set up.",
      "Thanks. We have about 12 developers who'll need access.",
      "Perfect. I'll provision the enterprise tier for you.",
      "Can we integrate with our existing SSO?",
      "Absolutely, we support SAML and OAuth 2.0."
    ],
    summary: "Successfully onboarded TechStart Inc. Marcus needs SSO integration for 12 developers. Scheduled technical setup call for Thursday.",
    keyPoints: ["12 developer licenses", "SSO integration required", "Enterprise tier selected", "Tech setup Thursday 2pm"],
    suggestions: ["Send SSO documentation", "Schedule training session"],
    prepNotes: "Prepare enterprise onboarding checklist, verify SSO capabilities"
  },
  {
    id: '3',
    title: 'Investor Follow-up Call',
    contactName: 'Elena Rodriguez',
    contactRole: 'Partner at VC Firm',
    date: new Date(Date.now() - 259200000).toISOString(),
    duration: 900,
    status: 'completed',
    transcript: [
      "Elena, thanks for the quick follow-up.",
      "I wanted to clarify a few points from your pitch deck.",
      "Of course, happy to answer any questions.",
      "Your burn rate seems high compared to revenue. Walk me through that.",
      "We front-loaded engineering hires, but revenue is ramping faster than projected."
    ],
    summary: "Addressed concerns about burn rate vs revenue growth. Elena impressed by engineering team but wants to see 3-month runway extension. Follow-up meeting scheduled next week.",
    keyPoints: ["Burn rate concerns addressed", "Revenue ramping ahead of plan", "Need 3-month runway extension", "Next meeting Tuesday"],
    suggestions: ["Prepare financial projections", "Highlight customer retention metrics"],
    prepNotes: "Review financial model, prepare runway scenarios"
  },
  {
    id: '4',
    title: 'Remote Team Sync',
    contactName: 'David Park',
    contactRole: 'Engineering Lead',
    date: new Date(Date.now() - 345600000).toISOString(),
    duration: 3600,
    status: 'completed',
    transcript: [
      "Let's discuss the sprint retrospective and upcoming priorities.",
      "The deployment went smoothly, but we hit some latency issues.",
      "What's the current status on the caching layer?",
      "Redis is configured, but we're seeing memory spikes.",
      "Let's prioritize monitoring before we scale further."
    ],
    summary: "Sprint retrospective completed. Latency issues identified in caching layer. Team agreed to implement monitoring before scaling. David to investigate Redis memory configuration.",
    keyPoints: ["Deployment successful", "Redis memory spikes", "Monitoring priority", "Investigation due Wednesday"],
    suggestions: ["Review Redis eviction policies", "Consider memory profiling"],
    prepNotes: "Review sprint metrics, check deployment logs"
  },
  {
    id: '5',
    title: 'Vendor Negotiation: Cloud Services',
    contactName: 'Jennifer Walsh',
    contactRole: 'Account Manager',
    date: new Date(Date.now() - 432000000).toISOString(),
    duration: 1200,
    status: 'completed',
    transcript: [
      "Jennifer, we need to discuss the renewal terms.",
      "I understand you're looking for better rates.",
      "Our usage has tripled, but the per-unit pricing hasn't adjusted.",
      "Let me see what flexibility I have on volume discounts.",
      "We're also considering competitors who offer reserved instance pricing."
    ],
    summary: "Negotiated 20% volume discount on cloud services. Jennifer offered reserved instance pricing for 1-year commitment. Legal to review contract terms by Monday.",
    keyPoints: ["20% volume discount secured", "Reserved instance option", "1-year commitment", "Legal review Monday"],
    suggestions: ["Calculate total cost of ownership", "Compare with competitor quotes"],
    prepNotes: "Gather usage metrics, research competitor pricing"
  },
  {
    id: '6',
    title: 'Interview: Senior Developer',
    contactName: 'Alex Thompson',
    contactRole: 'Candidate',
    date: new Date(Date.now() - 518400000).toISOString(),
    duration: 2700,
    status: 'completed',
    transcript: [
      "Tell me about your experience with distributed systems.",
      "I led the migration to microservices at my previous company.",
      "What challenges did you face with service discovery?",
      "We initially used Consul, but moved to Kubernetes DNS for simplicity.",
      "How do you handle circuit breakers in your architecture?"
    ],
    summary: "Strong technical candidate with microservices experience. Alex demonstrated deep knowledge of Kubernetes and resilience patterns. Recommended for onsite interview. HR to schedule within 48 hours.",
    keyPoints: ["Microservices expertise", "Kubernetes experience", "Strong on resilience patterns", "Recommend onsite"],
    suggestions: ["Ask about team leadership experience", "Discuss conflict resolution scenarios"],
    prepNotes: "Review resume, prepare system design questions"
  },
  {
    id: '7',
    title: 'Weekly 1:1 with Manager',
    contactName: 'Rachel Kim',
    contactRole: 'VP of Engineering',
    date: new Date(Date.now() - 604800000).toISOString(),
    duration: 1800,
    status: 'completed',
    transcript: [
      "How are you feeling about the team velocity?",
      "We've improved, but I think we can optimize the review process.",
      "What specific changes would you propose?",
      "I'd like to implement pair programming for complex features.",
      "That could work. Let's pilot it with the authentication module."
    ],
    summary: "Discussed team velocity and process improvements. Agreed to pilot pair programming for authentication module. Rachel supportive of professional development budget for conferences.",
    keyPoints: ["Pair programming pilot approved", "Authentication module first", "Conference budget available", "Velocity up 12%"],
    suggestions: ["Prepare pair programming guidelines", "Research conferences"],
    prepNotes: "Prepare velocity charts, list process bottlenecks"
  },
  {
    id: '8',
    title: 'Partnership Discussion: Design Agency',
    contactName: 'Jordan Lee',
    contactRole: 'Creative Director',
    date: new Date(Date.now() - 691200000).toISOString(),
    duration: 1500,
    status: 'completed',
    transcript: [
      "Jordan, I'm interested in exploring a partnership for our product redesign.",
      "We'd love to collaborate. What's your timeline?",
      "We're looking at Q2 for the initial concepts.",
      "That works for us. What's the budget range?",
      "Between 50-75k for the MVP phase."
    ],
    summary: "Partnership terms discussed for Q2 redesign. Budget aligned at 50-75k for MVP. Jordan to send portfolio examples and proposal by Wednesday. Legal to draft MOU.",
    keyPoints: ["Q2 timeline confirmed", "Budget 50-75k approved", "Proposal due Wednesday", "MOU to be drafted"],
    suggestions: ["Request case studies", "Clarify IP ownership"],
    prepNotes: "Review agency portfolio, prepare design requirements doc"
  }
];

export const getCalls = async (): Promise<Call[]> => {
  try {
    const initialized = await AsyncStorage.getItem(INITIALIZED_KEY);
    if (!initialized) {
      await AsyncStorage.setItem(CALLS_KEY, JSON.stringify(demoCalls));
      await AsyncStorage.setItem(INITIALIZED_KEY, 'true');
      return demoCalls;
    }
    
    const json = await AsyncStorage.getItem(CALLS_KEY);
    return json ? JSON.parse(json) : [];
  } catch (e) {
    return [];
  }
};

export const saveCalls = async (calls: Call[]): Promise<void> => {
  await AsyncStorage.setItem(CALLS_KEY, JSON.stringify(calls));
};