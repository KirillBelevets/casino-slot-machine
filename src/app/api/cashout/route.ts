import { NextRequest, NextResponse } from "next/server";
import { CashoutResponse } from "@/types/game";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

export async function POST(request: NextRequest) {
  try {
    const { sessionId } = await request.json();

    if (!sessionId) {
      return NextResponse.json(
        { error: "Session ID is required" },
        { status: 400 }
      );
    }

    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: { user: true },
    });

    if (!session || !session.isActive) {
      return NextResponse.json(
        { error: "Invalid or inactive session" },
        { status: 400 }
      );
    }

    // Update user account with credits from session
    const updatedUser = await prisma.user.update({
      where: { id: session.userId },
      data: {
        totalCredits: { increment: session.credits },
        totalSessions: { increment: 1 },
        totalWinnings: { increment: session.credits },
        lastActiveAt: new Date(),
      },
    });

    logger.info(
      "Cashout processed successfully",
      {
        userId: updatedUser.id,
        sessionId,
        sessionCredits: session.credits,
        userTotalCredits: updatedUser.totalCredits,
        totalSessions: updatedUser.totalSessions,
      },
      request
    );

    // Close the session and record final stats
    const closedSession = await prisma.session.update({
      where: { id: sessionId },
      data: {
        isActive: false,
        endedAt: new Date(),
        finalCredits: session.credits,
      },
    });

    // Create transaction record for cashout
    await prisma.transaction.create({
      data: {
        userId: session.userId,
        sessionId: sessionId,
        type: "CASHOUT",
        amount: session.credits,
        balance: updatedUser.totalCredits,
      },
    });

    const sessionDuration =
      closedSession.endedAt!.getTime() - closedSession.createdAt.getTime();

    const response: CashoutResponse = {
      finalCredits: session.credits,
      sessionClosed: true,
      userTotalCredits: updatedUser.totalCredits,
      sessionStats: {
        totalRolls: closedSession.totalRolls,
        totalWins: closedSession.totalWins,
        totalLosses: closedSession.totalLosses,
        sessionDuration: Math.round(sessionDuration / 1000), // Duration in seconds
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    logger.error("Failed to process cashout", error as Error, {}, request);
    return NextResponse.json(
      { error: "Failed to process cashout" },
      { status: 500 }
    );
  }
}
