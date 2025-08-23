# 🎰 Casino Slot Machine - Full Stack Application

A professional casino slot machine application built with Next.js 15, React 19, TypeScript, Tailwind CSS, and PostgreSQL. This project demonstrates full-stack development skills with a focus on game mechanics, user experience, and data persistence.

## ✨ Features

### 🎮 Core Game Mechanics

- **3-reel slot machine** with beautiful animations
- **4 symbols**: Cherry (10 credits), Lemon (20 credits), Orange (30 credits), Watermelon (40 credits)
- **Progressive cheating system**: House always wins when player has high credits
  - Below 40 credits: Fair play (no cheating)
  - 40-60 credits: 30% chance to re-roll wins
  - Above 60 credits: 60% chance to re-roll wins
- **Sequential result reveal**: 1st reel at 1s, 2nd at 2s, 3rd at 3s
- **Smooth animations**: Rolling GIFs, BOOM effects, and transitions

### 💾 Data Persistence

- **PostgreSQL database** with Prisma ORM
- **User accounts** with persistent credit tracking
- **Session history** with comprehensive statistics
- **Transaction audit trail** for all credit movements
- **Real persistence** across server restarts

### 🎨 User Experience

- **Casino-themed design** with professional fonts
- **Responsive layout** for all devices
- **Real-time feedback** and status updates
- **Debug information** for development and testing
- **Session statistics** and user account overview

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 12+
- npm or yarn

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd casino-slot-machine
npm install
```

### 2. Database Setup

```bash
# Run the setup script (macOS/Linux)
./scripts/setup-db.sh

# Or manually:
# 1. Install PostgreSQL
# 2. Create database: createdb casino_slot_machine
# 3. Update .env with your credentials
```

### 3. Environment Configuration

Create `.env` file in the root directory:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/casino_slot_machine"
NODE_ENV="development"
```

### 4. Database Migration

```bash
npx prisma migrate dev --name init
```

### 5. Verify Database

```bash
# Check if database is working
npm run db:check
```

### 6. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to play!

## 🏗️ Architecture

### Frontend

- **Next.js 15** with App Router
- **React 19** with modern hooks
- **TypeScript** for type safety
- **Tailwind CSS 4** for styling
- **Framer Motion** for animations
- **Zustand** for state management

### Backend

- **Next.js API Routes** for server-side logic
- **Prisma ORM** for database operations
- **PostgreSQL** for persistent storage
- **TypeScript** throughout the stack

### Database Schema

```sql
-- Users table for persistent accounts
users (id, totalCredits, totalSessions, totalWinnings, createdAt, lastActiveAt)

-- Sessions table for game history
sessions (id, userId, credits, isActive, createdAt, endedAt, finalCredits, totalRolls, totalWins, totalLosses)

-- Transactions table for audit trail
transactions (id, userId, sessionId, type, amount, balance, createdAt)
```

## 🎯 Game Rules

### Starting Credits

- Each new session starts with **10 credits**

### Symbol Rewards

- **Cherry (C)**: 10 credits
- **Lemon (L)**: 20 credits
- **Orange (O)**: 30 credits
- **Watermelon (W)**: 40 credits

### Winning Conditions

- **Three matching symbols** in a row = Win
- **1 credit cost** per spin
- **Reward added** to session credits

### Cheating Mechanism

The house implements a "smart" cheating system:

- **Credits < 40**: Fair play, no cheating
- **Credits 40-60**: 30% chance to re-roll wins
- **Credits > 60**: 60% chance to re-roll wins

_Note: Only one re-roll attempt per win to maintain game balance_

## 🔧 Development

### Project Structure

```
casino-slot-machine/
├── src/
│   ├── app/                 # Next.js App Router
│   │   ├── api/            # API endpoints
│   │   │   ├── session/    # Session management
│   │   │   ├── roll/       # Game logic
│   │   │   └── cashout/    # Session closure
│   │   ├── globals.css     # Global styles
│   │   ├── layout.tsx      # Root layout
│   │   └── page.tsx        # Main page
│   ├── components/         # React components
│   │   └── SlotMachine.tsx # Main game component
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Utilities
│   │   └── prisma.ts       # Database client
│   └── types/              # TypeScript types
│       └── game.ts         # Game interfaces
├── prisma/                 # Database schema
│   └── schema.prisma       # Prisma schema
├── public/                 # Static assets
│   └── images/             # Game images
├── scripts/                # Setup scripts
└── package.json            # Dependencies
```

### Key Components

#### SlotMachine.tsx

- Main game component with state management
- Handles animations, timing, and user interactions
- Integrates with backend API endpoints

#### API Routes

- **`/api/session`**: Create new game sessions and user accounts
- **`/api/roll`**: Process slot machine spins with cheating logic
- **`/api/cashout`**: Close sessions and save credits to user accounts

#### Database Layer

- **Prisma Client**: Type-safe database operations
- **Transaction logging**: Complete audit trail
- **User isolation**: Secure session management

### Testing Features

- **Test mode**: Forces wins every 5th roll for testing
- **Debug logging**: Comprehensive console output
- **Session tracking**: Real-time statistics display

## 🚀 Deployment

### Production Database

Update `.env` with production database URL:

```env
DATABASE_URL="postgresql://prod_user:prod_password@prod_host:5432/casino_slot_machine"
NODE_ENV="production"
```

### Build and Deploy

```bash
npm run build
npm start
```

## 📝 Assignment Requirements

This implementation satisfies all core requirements:

✅ **Full-stack application** with Next.js  
✅ **Server-side game logic** with cheating mechanism  
✅ **Client-side UI** with 3-reel slot machine  
✅ **Symbol rewards** and win detection  
✅ **Sequential result timing** (1s, 2s, 3s)  
✅ **Credit management** and session tracking  
✅ **Cash-out endpoint** that saves credits to user accounts  
✅ **Persistent storage** with PostgreSQL  
✅ **Professional architecture** with proper separation of concerns

## 🧪 Testing Strategy

### Manual Testing Through UI

1. **Start Application**: `npm run dev`
2. **Create Session**: Click "NEW GAME" to create a new user and session
3. **Play Rounds**: Use "PULL (1 Credit)" to spin the slots
4. **Cash Out**: Click "CASH OUT" to save credits to user account
5. **Verify Persistence**: Restart server and check if data remains

### Database Verification

```bash
# Check database state
npm run db:check

# Open Prisma Studio for visual inspection
npm run db:studio
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is created for recruitment assignment purposes.

---

**🎰 Happy Gaming! 🎰**

_Built with modern web technologies and professional software engineering practices._
