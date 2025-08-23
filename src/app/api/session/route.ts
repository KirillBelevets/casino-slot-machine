import { NextRequest, NextResponse } from "next/server";
import { GameSession, UserAccount } from "@/types/game";

// In-memory storage for users and sessions
declare global {
  var users: Map<string, UserAccount> | undefined;
  var sessions: Map<string, GameSession> | undefined;
}

if (!global.users) {
  global.users = new Map<string, UserAccount>();
}

if (!global.sessions) {
  global.sessions = new Map<string, GameSession>();
}

const users = global.users;
const sessions = global.sessions;

export async function POST(request: NextRequest) {
  try {
    // Create a new user account (in production, this would come from authentication)
    const userId = `user_${Date.now()}_${Math.random()
      .toString(36)
      .substring(2, 11)}`;

    const newUser: UserAccount = {
      id: userId,
      totalCredits: 0, // Start with 0, will be updated after cashout
      totalSessions: 0,
      totalWinnings: 0,
      createdAt: new Date(),
      lastActiveAt: new Date(),
    };

    // Create a new game session
    const sessionId = `session_${Date.now()}_${Math.random()
      .toString(36)
      .substring(2, 11)}`;

    const newSession: GameSession = {
      id: sessionId,
      userId: userId,
      credits: 10, // Starting credits as per assignment
      isActive: true,
      createdAt: new Date(),
      totalRolls: 0,
      totalWins: 0,
      totalLosses: 0,
    };

    // Store user and session
    users.set(userId, newUser);
    sessions.set(sessionId, newSession);

    console.log("New user created:", {
      userId,
      totalCredits: newUser.totalCredits,
    });
    console.log("New session created:", {
      sessionId,
      credits: newSession.credits,
    });

    return NextResponse.json(newSession);
  } catch (error) {
    console.error("Error creating session:", error);
    return NextResponse.json(
      { error: "Failed to create session" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("id");

    if (!sessionId) {
      return NextResponse.json(
        { error: "Session ID is required" },
        { status: 400 }
      );
    }

    const session = sessions.get(sessionId);
    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    return NextResponse.json(session);
  } catch (error) {
    console.error("Error fetching session:", error);
    return NextResponse.json(
      { error: "Failed to fetch session" },
      { status: 500 }
    );
  }
}
