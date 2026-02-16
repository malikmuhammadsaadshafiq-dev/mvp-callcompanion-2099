<div align="center">

# CallCompanion

**Real-time AI call assistant that suggests talking points and transcribes key details for socially anxious professionals.**

![React Native](https://img.shields.io/badge/React%20Native-333?style=flat-square) ![Whisper API](https://img.shields.io/badge/Whisper%20API-333?style=flat-square) ![GPT-4](https://img.shields.io/badge/GPT--4-333?style=flat-square)
![AI Powered](https://img.shields.io/badge/AI-Powered-blueviolet?style=flat-square)
![Type](https://img.shields.io/badge/Type-Mobile%20App-blue?style=flat-square)
![Tests](https://img.shields.io/badge/Tests-10%2F14-brightgreen?style=flat-square)

</div>

---

## Problem

Phone anxiety causes missed opportunities and stress during spontaneous work calls, especially for remote workers.

## Who Is This For?

Introverted remote workers and freelancers who struggle with impromptu phone conversations.


## Inspiration

This product was inspired by real user discussions and pain points discovered on Reddit communities including r/SideProject, r/startups, r/SaaS, and r/AppIdeas.


## Features

- **Real-time transcription**
- **Context-aware response suggestions**
- **Post-call summary generation**
- **Call prep note integration**

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| React Native | Core dependency |
| Whisper API | Core dependency |
| GPT-4 | Core dependency |
| Kimi K2.5 (NVIDIA) | AI/LLM integration |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [Expo CLI](https://docs.expo.dev/get-started/installation/) (`npm install -g expo-cli`)
- Expo Go app on your phone ([iOS](https://apps.apple.com/app/expo-go/id982107779) / [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))

### Installation

1. Clone the repository
```bash
git clone https://github.com/malikmuhammadsaadshafiq-dev/mvp-callcompanion.git
cd mvp-callcompanion
```

2. Install dependencies
```bash
npm install
```

3. Start the development server
```bash
npx expo start
```

4. Scan the QR code with Expo Go (Android) or Camera app (iOS)

## Usage Guide

### Core Workflows

**1. Real-time transcription**
   - Navigate to the relevant section in the app
   - Follow the on-screen prompts to complete the action
   - Results are displayed in real-time

**2. Context-aware response suggestions**
   - Navigate to the relevant section in the app
   - Follow the on-screen prompts to complete the action
   - Results are displayed in real-time

**3. Post-call summary generation**
   - Navigate to the relevant section in the app
   - Follow the on-screen prompts to complete the action
   - Results are displayed in real-time

### AI Features

This app uses **Kimi K2.5** via NVIDIA API for intelligent processing.

To use AI features, add your NVIDIA API key:
```bash
# Create .env.local file
echo "NVIDIA_API_KEY=nvapi-your-key" > .env.local
```

Get a free API key at [build.nvidia.com](https://build.nvidia.com)


## Quality Assurance

| Test | Status |
|------|--------|
| Has state management | ✅ Pass |
| Has form/input handling | ✅ Pass |
| Has click handlers (2+) | ⚠️ Needs attention |
| Has demo data | ✅ Pass |
| Has loading states | ✅ Pass |
| Has user feedback | ✅ Pass |
| No placeholder text | ✅ Pass |
| Has CRUD operations | ✅ Pass |
| Has empty states | ✅ Pass |
| Has responsive layout | ⚠️ Needs attention |
| Has search/filter | ⚠️ Needs attention |
| Has tab navigation | ⚠️ Needs attention |
| Has data persistence | ✅ Pass |
| No dead links | ✅ Pass |

**Overall Score: 10/14**

## Project Structure

```
├── App.tsx                # Entry point
├── app.json              # Expo configuration
├── package.json          # Dependencies
├── assets/               # Images & fonts
└── src/
    ├── components/       # Reusable UI components
    ├── screens/          # App screens
    └── utils/            # Helper functions
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License — use freely for personal and commercial projects.

---

<div align="center">

**Built autonomously by [NeuraFinity MVP Factory](https://github.com/malikmuhammadsaadshafiq-dev/NeuraFinity)** — an AI-powered system that discovers real user needs and ships working software.

</div>
