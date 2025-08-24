import { NextRequest, NextResponse } from "next/server";
import { RollResult, Symbol, SYMBOLS } from "@/types/game";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

function generateRandomSymbols(): [Symbol, Symbol, Symbol] {
  const symbols: Symbol[] = ["C", "L", "O", "W"];
  return [
    symbols[Math.floor(Math.random() * symbols.length)],
    symbols[Math.floor(Math.random() * symbols.length)],
    symbols[Math.floor(Math.random() * symbols.length)],
  ];
}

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

function shouldCheat(credits: number): boolean {
  if (credits < 40) {
    return false;
  }

  if (credits <= 60) {
    const chance = 0.3;
    const roll = Math.random();
    const willCheat = roll < chance;
    return willCheat;
  }

  const chance = 0.6;
  const roll = Math.random();
  const willCheat = roll < chance;
  return willCheat;
}

export async function POST(request: NextRequest) {
  try {
    const { sessionId } = await request.json();
    logger.info("Roll request received", { sessionId }, request);

    if (!sessionId) {
      logger.warn("Roll request missing session ID", {}, request);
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
      logger.warn("Invalid or inactive session", { sessionId }, request);
      return NextResponse.json(
        { error: "Invalid or inactive session" },
        { status: 400 }
      );
    }

    if (session.credits < 1) {
      logger.warn(
        "Insufficient credits for roll",
        {
          sessionId,
          credits: session.credits,
        },
        request
      );
      return NextResponse.json(
        { error: "Insufficient credits" },
        { status: 400 }
      );
    }

    // Deduct 1 credit for the roll and update session
    const updatedSession = await prisma.session.update({
      where: { id: sessionId },
      data: {
        credits: { decrement: 1 },
        totalRolls: { increment: 1 },
      },
    });

    logger.sessionUpdate(
      sessionId,
      session.userId,
      "ROLL_DEDUCT",
      updatedSession.credits,
      request
    );
    logger.debug(
      "Session stats updated",
      {
        totalRolls: updatedSession.totalRolls,
        credits: updatedSession.credits,
      },
      request
    );

    // Generate initial result
    let symbols = generateRandomSymbols();
    let result = checkWin(symbols);

    logger.gameAction(
      "ROLL_RESULT",
      sessionId,
      session.userId,
      {
        symbols,
        isWin: result.isWin,
        reward: result.reward,
      },
      request
    );

    // Apply cheating logic if player has high credits
    if (result.isWin && shouldCheat(updatedSession.credits)) {
      const probability = updatedSession.credits <= 60 ? 0.3 : 0.6;
      logger.cheatingDecision(
        updatedSession.credits,
        true,
        probability,
        request
      );

      logger.info(
        "Cheating activated - performing re-roll",
        {
          sessionId,
          originalResult: {
            symbols,
            isWin: result.isWin,
            reward: result.reward,
          },
          cheatingProbability: `${probability * 100}%`,
        },
        request
      );

      // Re-roll ONCE (as per assignment requirements)
      symbols = generateRandomSymbols();
      result = checkWin(symbols);

      logger.info(
        "Re-roll result after cheating",
        {
          sessionId,
          newResult: { symbols, isWin: result.isWin, reward: result.reward },
          cheatingSuccess: !result.isWin,
        },
        request
      );
    } else if (result.isWin) {
      logger.info(
        "Player won fairly - no cheating applied",
        {
          sessionId,
          credits: updatedSession.credits,
          cheatingThreshold: 40,
        },
        request
      );
    } else {
      logger.debug("Player lost - no cheating needed", { sessionId }, request);
    }

    // Update session based on result
    if (result.isWin) {
      // Update session with win
      await prisma.session.update({
        where: { id: sessionId },
        data: {
          credits: { increment: result.reward },
          totalWins: { increment: 1 },
        },
      });

      // Update user account with win reward
      await prisma.user.update({
        where: { id: session.userId },
        data: {
          totalCredits: { increment: result.reward },
          totalWinnings: { increment: result.reward },
          lastActiveAt: new Date(),
        },
      });

      // Create transaction record for win
      await prisma.transaction.create({
        data: {
          userId: session.userId,
          sessionId: sessionId,
          type: "WIN_REWARD",
          amount: result.reward,
          balance: updatedSession.credits + result.reward,
        },
      });

      const newBalance = updatedSession.credits + result.reward;
      logger.sessionUpdate(
        sessionId,
        session.userId,
        "ROLL_WIN",
        newBalance,
        request
      );
      logger.userUpdate(session.userId, "WIN_REWARD", result.reward, request);

      logger.info(
        "Player won roll",
        {
          sessionId,
          reward: result.reward,
          newBalance,
          totalWins: updatedSession.totalWins + 1,
        },
        request
      );
    } else {
      await prisma.session.update({
        where: { id: sessionId },
        data: {
          totalLosses: { increment: 1 },
        },
      });

      // Create transaction record for roll cost
      await prisma.transaction.create({
        data: {
          userId: session.userId,
          sessionId: sessionId,
          type: "ROLL_COST",
          amount: -1,
          balance: updatedSession.credits,
        },
      });

      logger.info(
        "Player lost roll",
        {
          sessionId,
          totalLosses: updatedSession.totalLosses + 1,
        },
        request
      );
    }

    // Get updated session for final credits
    const finalSession = await prisma.session.findUnique({
      where: { id: sessionId },
    });

    const rollResult: RollResult = {
      symbols,
      isWin: result.isWin,
      reward: result.reward,
      newCredits: finalSession!.credits,
    };

    return NextResponse.json(rollResult);
  } catch (error) {
    logger.error("Failed to process roll request", error as Error, {}, request);
    return NextResponse.json({ error: "Failed to roll" }, { status: 500 });
  }
}
