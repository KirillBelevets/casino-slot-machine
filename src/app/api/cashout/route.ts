import { NextRequest, NextResponse } from "next/server";
import { GameSession, CashoutResponse } from "@/types/game";

// In-memory storage for sessions (shared with other routes)
declare global {
  var sessions: Map<string, GameSession> | undefined;
}

if (!global.sessions) {
  global.sessions = new Map<string, GameSession>();
}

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

    // Close the session
    session.isActive = false;
    sessions.set(sessionId, session);

    const response: CashoutResponse = {
      finalCredits: session.credits,
      sessionClosed: true,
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
