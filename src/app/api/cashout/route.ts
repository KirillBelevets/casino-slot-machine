import { NextRequest, NextResponse } from "next/server";
import { GameSession, CashoutResponse, UserAccount } from "@/types/game";

// In-memory storage for users and sessions (shared with other routes)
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
    const { sessionId } = await request.json();

    if (!sessionId) {
      return NextResponse.json(
        { error: "Session ID is required" },
        { status: 400 }
      );
    }

    const session = sessions.get(sessionId);
    if (!session || !session.isActive) {
      return NextResponse.json(
        { error: "Invalid or inactive session" },
        { status: 400 }
      );
    }

    // Get the user account
    const user = users.get(session.userId);
    if (!user) {
      return NextResponse.json(
        { error: "User account not found" },
        { status: 400 }
      );
    }

    // Save credits to user account (this is the key requirement!)
    user.totalCredits += session.credits;
    user.totalSessions += 1;
    user.totalWinnings += session.credits;
    user.lastActiveAt = new Date();

    // Close the session and record final stats
    session.isActive = false;
    session.endedAt = new Date();
    session.finalCredits = session.credits;

    // Update both user and session
    users.set(session.userId, user);
    sessions.set(sessionId, session);

    console.log("Cashout processed:", {
      userId: user.id,
      sessionCredits: session.credits,
      userTotalCredits: user.totalCredits,
      totalSessions: user.totalSessions,
    });

    const sessionDuration =
      session.endedAt.getTime() - session.createdAt.getTime();

    const response: CashoutResponse = {
      finalCredits: session.credits,
      sessionClosed: true,
      userTotalCredits: user.totalCredits,
      sessionStats: {
        totalRolls: session.totalRolls,
        totalWins: session.totalWins,
        totalLosses: session.totalLosses,
        sessionDuration: Math.round(sessionDuration / 1000), // Duration in seconds
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error processing cashout:", error);
    return NextResponse.json(
      { error: "Failed to process cashout" },
      { status: 500 }
    );
  }
}
