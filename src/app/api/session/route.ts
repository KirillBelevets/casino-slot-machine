import { NextRequest, NextResponse } from "next/server";
import { GameSession } from "@/types/game";

// In-memory storage for sessions (shared with other routes)
declare global {
  var sessions: Map<string, GameSession> | undefined;
}

if (!global.sessions) {
  global.sessions = new Map<string, GameSession>();
}

const sessions = global.sessions;

export async function POST() {
  try {
    const sessionId = crypto.randomUUID();
    const session: GameSession = {
      id: sessionId,
      credits: 50, // Changed to 50 to test 30% cheating probability range
      isActive: true,
      createdAt: new Date(),
    };

    sessions.set(sessionId, session);
    console.log(
      "Session created:",
      sessionId,
      "Total sessions:",
      sessions.size
    );

    return NextResponse.json(session);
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
