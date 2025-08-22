# 🎰 Casino Slot Machine - Full Stack Application

## 🎯 Project Overview

This is a full-stack slot machine game built for a recruitment assignment. The application features a sophisticated cheating mechanism that ensures "the house always wins" - a unique twist that makes this slot machine different from traditional fair games.

## 🚀 Technology Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS 4
- **Animations**: Framer Motion
- **State Management**: Zustand
- **Backend**: Next.js API Routes
- **Storage**: In-memory storage (easily replaceable with database)
- **Testing**: Jest, React Testing Library

## 🎮 Game Features

### Core Mechanics

- **Starting Credits**: 10 credits per session
- **Roll Cost**: 1 credit per spin
- **Win Condition**: Match 3 identical symbols in a row
- **Symbols & Rewards**:
  - 🍒 Cherry (C): 10 credits
  - 🍋 Lemon (L): 20 credits
  - 🍊 Orange (O): 30 credits
  - 🍉 Watermelon (W): 40 credits

### The "House Always Wins" Twist

- **Below 40 credits**: Fair random rolls
- **40-60 credits**: 30% chance of re-rolling winning combinations
- **Above 60 credits**: 60% chance of re-rolling winning combinations

### Visual Experience

- **Spinning Animation**: All reels spin with 'X' during roll
- **Sequential Reveal**: Results appear one by one (1s, 2s, 3s delays)
- **Smooth Transitions**: Framer Motion animations for engaging UX
- **Responsive Design**: Beautiful UI that works on all devices

## 🏗️ Architecture

### Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API endpoints
│   │   ├── session/       # Session management
│   │   ├── roll/          # Slot machine logic
│   │   └── cashout/       # End game session
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main page
├── components/             # React components
│   └── SlotMachine.tsx    # Main game component
├── store/                  # State management
│   └── gameStore.ts       # Zustand store
└── types/                  # TypeScript definitions
    └── game.ts            # Game interfaces
```

### Key Components

#### 1. **SlotMachine Component** (`src/components/SlotMachine.tsx`)

- Main game interface with 3 slot reels
- Handles game state and user interactions
- Implements sequential reveal animations
- Responsive design with Tailwind CSS

#### 2. **Game Store** (`src/store/gameStore.ts`)

- Centralized state management using Zustand
- Manages session, credits, rolling state, and results
- Provides clean actions for game operations

#### 3. **API Routes**

- **`/api/session`**: Creates and manages game sessions
- **`/api/roll`**: Handles slot machine logic with cheating mechanism
- **`/api/cashout`**: Ends game session and returns final credits

## 🎲 Game Logic Implementation

### Cheating Algorithm

```typescript
function shouldCheat(credits: number): boolean {
  if (credits < 40) return false;
  if (credits <= 60) return Math.random() < 0.3; // 30% chance
  return Math.random() < 0.6; // 60% chance
}
```

### Win Detection

```typescript
function checkWin(symbols: [Symbol, Symbol, Symbol]): {
  isWin: boolean;
  reward: number;
} {
  if (symbols[0] === symbols[1] && symbols[1] === symbols[2]) {
    const reward = SYMBOLS[symbols[0]].reward;
    return { isWin: true, reward };
  }
  return { isWin: false, reward: 0 };
}
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd casino-slot-machine

# Install dependencies
npm install

# Run development server
npm run dev
```

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm test             # Run tests
```

## 🧪 Testing

The project includes comprehensive testing setup:

- **Jest** for test runner
- **React Testing Library** for component testing
- **Testing utilities** for API mocking

Run tests with:

```bash
npm test
```

## 🎨 UI/UX Features

### Design Principles

- **Casino Atmosphere**: Dark theme with purple/blue gradients
- **Visual Feedback**: Smooth animations and transitions
- **Accessibility**: High contrast colors and clear typography
- **Responsive**: Works seamlessly on desktop and mobile

### Animation Details

- **Spinning Reels**: Scale and rotation effects during roll
- **Sequential Reveal**: Staggered timing for dramatic effect
- **Hover Effects**: Interactive buttons with scale transformations
- **Smooth Transitions**: CSS transitions for all interactive elements

## 🔧 Technical Implementation

### State Management

- **Zustand Store**: Lightweight and performant state management
- **Immutable Updates**: Clean state updates without side effects
- **Type Safety**: Full TypeScript integration

### API Design

- **RESTful Endpoints**: Clean, predictable API structure
- **Error Handling**: Comprehensive error responses
- **Session Management**: Secure session handling with UUIDs

### Performance Optimizations

- **Client-side State**: Minimal server round-trips
- **Efficient Re-renders**: Optimized React component updates
- **Animation Performance**: Hardware-accelerated CSS transforms

## 🚧 Development Journey

### Phase 1: Foundation (Current)

- ✅ Project setup with Next.js 15 and TypeScript
- ✅ Core game types and interfaces
- ✅ Basic API structure
- ✅ Main slot machine component
- ✅ State management with Zustand

### Phase 2: Enhancement (Planned)

- 🔄 Sound effects and audio feedback
- 🔄 More sophisticated animations
- 🔄 Statistics and game history
- 🔄 Progressive difficulty scaling

### Phase 3: Production Ready

- 🔄 Database integration (PostgreSQL/MongoDB)
- 🔄 User authentication and profiles
- 🔄 Leaderboards and achievements
- 🔄 Comprehensive testing suite

## 🎯 Key Challenges & Solutions

### Challenge 1: Sequential Animation Timing

**Problem**: Implementing the 1s, 2s, 3s reveal delays
**Solution**: Used `setTimeout` with state management to control reel states independently

### Challenge 2: Cheating Mechanism

**Problem**: Implementing fair cheating that doesn't feel broken
**Solution**: Progressive cheating based on credit levels with re-roll logic

### Challenge 3: State Synchronization

**Problem**: Keeping client and server state in sync
**Solution**: Centralized Zustand store with clear action patterns

## 🔮 Future Enhancements

### Immediate Improvements

- [ ] Add sound effects for wins/losses
- [ ] Implement particle effects for big wins
- [ ] Add haptic feedback for mobile devices
- [ ] Create more sophisticated cheating algorithms

### Long-term Features

- [ ] Multiplayer support
- [ ] Tournament mode
- [ ] Custom symbol themes
- [ ] Advanced statistics and analytics

## 📝 Code Quality

### Standards

- **TypeScript**: Strict type checking enabled
- **ESLint**: Comprehensive linting rules
- **Prettier**: Consistent code formatting
- **Component Structure**: Reusable, maintainable components

### Best Practices

- **Separation of Concerns**: Clear separation between UI, logic, and data
- **Error Boundaries**: Graceful error handling throughout
- **Performance**: Optimized re-renders and animations
- **Accessibility**: ARIA labels and keyboard navigation

## 🤝 Contributing

This is a recruitment assignment, but the code is structured to be easily extensible. Key areas for contribution:

- Enhanced cheating algorithms
- Additional game modes
- Improved animations and effects
- Better testing coverage

## 📄 License

This project is created for recruitment purposes. All rights reserved.

---

**Built with ❤️ using Next.js, React, and TypeScript**

_"The house always wins... but the journey is half the fun!"_ 🎰✨
