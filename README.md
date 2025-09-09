# DeepFake Detective

A Next.js web application for analyzing audio and video files to detect deepfake voices using AI.

## Features
- Upload audio or video files for analysis
- Interactive drag-and-drop UI
- Real-time feedback and confidence score
- AI-powered voice authenticity detection

## Getting Started

### Prerequisites
- Node.js (v18 or newer recommended)
- npm

### Installation
1. Clone the repository or download the source code.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open your browser and go to [http://localhost:3000](http://localhost:3000) (or the port shown in your terminal).

## Project Structure
- `src/app/` — Main app pages and layout
- `src/components/` — Reusable UI components
- `src/hooks/` — Custom React hooks
- `src/lib/` — Utility functions
- `src/ai/` — AI flows and logic

## Customization
- Update UI components in `src/components/ui/` for custom styles
- Modify AI logic in `src/ai/flows/audio-classification.ts`

## License
MIT

---

*Powered by AI. Results are probabilistic and not guaranteed to be 100% accurate.*
