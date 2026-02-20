# Creative Focus OS

Your daily creative compass. One task. One focus. No decisions.

![Screenshot Placeholder](https://via.placeholder.com/800x400/0f172a/ffffff?text=Creative+Focus+OS)

## What It Is

Creative Focus OS eliminates decision fatigue by showing you exactly ONE task to focus on each day. No scrolling through endless lists. No wondering what to do next. Just open the app and start.

### The Problem It Solves

Creatives have too many ideas and not enough focus. Traditional task managers show you everything at once, leading to:
- Analysis paralysis
- Context switching
- Decision fatigue
- Procrastination

Creative Focus OS uses a smart scoring algorithm to pick your most important task automatically.

## Who It's For

- **Freelancers** juggling multiple clients
- **Designers** with competing priorities
- **Writers** managing research, drafts, and deadlines
- **Entrepreneurs** wearing too many hats
- **Anyone** tired of staring at overwhelming task lists

## Features

### 🎯 Today's Focus Algorithm
- Smart scoring based on priority, deadline proximity, and impact
- Automatically selects the highest-value task
- Persists all day (no second-guessing)

### ✅ Simple Task Management
- Add tasks with priority, deadline, and impact
- Mark complete → next task auto-selected
- Clean, minimal interface

### 🔒 Daily Focus Lock
- Today's Focus stays locked until completed
- Build trust in your daily ritual
- No decision fatigue

### 📱 Fully Responsive
- Works on desktop, tablet, and mobile
- Touch-friendly interface
- No app store needed

## How the Scoring Works

```
Score = (priority × 3) + (deadlineProximity × 2) + (impact × 1)

Deadline Proximity:
- Due today/overdue: 3 points
- Due in 1-2 days: 2 points
- Due in 3-7 days: 1 point
- No deadline/>7 days: 0 points
```

## Setup

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Styling:** Tailwind CSS
- **UI:** shadcn/ui components
- **State:** React hooks + LocalStorage
- **Icons:** Lucide React

## Data Storage

All data is stored locally in your browser using LocalStorage. No account required. No cloud sync.

## Demo Mode

The app runs entirely client-side with no API keys needed. The "Demo Mode" badge indicates this is a fully local experience.

## Screenshot

![App Screenshot](https://via.placeholder.com/800x600/1e293b/ffffff?text=Today%27s+Focus+UI)

## Roadmap

- [x] Today's Focus v1.0
- [ ] Focus mode timer
- [ ] Task notes/subtasks
- [ ] Weekly review
- [ ] Export data

## License

MIT
