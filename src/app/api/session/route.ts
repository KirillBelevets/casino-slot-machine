import { NextRequest, NextResponse } from "next/server";
import { GameSession } from "@/types/game";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

export async function POST(request: NextRequest) {
  try {
    // Create a new user account in the database
    const newUser = await prisma.user.create({
      data: {
        totalCredits: 0, // Start with 0, will be updated after cashout
        totalSessions: 0,
        totalWinnings: 0,
      },
    });

    // Create a new game session linked to the user
    const newSession = await prisma.session.create({
      data: {
        userId: newUser.id,
        credits: 10, // Starting credits as per assignment
        isActive: true,
        totalRolls: 0,
        totalWins: 0,
        totalLosses: 0,
      },
    });

    // Create transaction record for session start
    await prisma.transaction.create({
      data: {
        userId: newUser.id,
        sessionId: newSession.id,
        type: "SESSION_START",
        amount: 10,
        balance: 10,
      },
    });

    logger.info(
      "New user created",
      {
        userId: newUser.id,
        totalCredits: newUser.totalCredits,
      },
      request
    );
    logger.info(
      "New session created",
      {
        sessionId: newSession.id,
        userId: newUser.id,
        credits: newSession.credits,
      },
      request
    );

    // Return session data in the expected format
    const sessionData: GameSession = {
      id: newSession.id,
      userId: newSession.userId,
      credits: newSession.credits,
      isActive: newSession.isActive,
      createdAt: newSession.createdAt,
      totalRolls: newSession.totalRolls,
      totalWins: newSession.totalWins,
      totalLosses: newSession.totalLosses,
    };

    return NextResponse.json(sessionData);
  } catch (error) {
    logger.error("Failed to create session", error as Error, {}, request);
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

    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        user: true,
        transactions: true,
      },
    });

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    const sessionData: GameSession = {
      id: session.id,
      userId: session.userId,
      credits: session.credits,
      isActive: session.isActive,
      createdAt: session.createdAt,
      totalRolls: session.totalRolls,
      totalWins: session.totalWins,
      totalLosses: session.totalLosses,
    };

    return NextResponse.json(sessionData);
  } catch (error) {
    console.error("Error fetching session:", error);
    return NextResponse.json(
      { error: "Failed to fetch session" },
      { status: 500 }
    );
  }
}
