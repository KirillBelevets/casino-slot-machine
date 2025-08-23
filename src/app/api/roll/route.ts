import { NextRequest, NextResponse } from "next/server";
import { RollResult, Symbol, SYMBOLS } from "@/types/game";
import { prisma } from "@/lib/prisma";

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
  console.log(`🤔 Cheating decision for ${credits} credits:`);

  if (credits < 40) {
    console.log(`  ❌ Below threshold (40) - No cheating allowed`);
    return false;
  }

  if (credits <= 60) {
    const chance = 0.3;
    const roll = Math.random();
    const willCheat = roll < chance;
    console.log(`  🎯 40-60 credits range - ${chance * 100}% chance to cheat`);
    console.log(
      `  🎲 Random roll: ${roll.toFixed(3)} ${
        willCheat ? "✅ CHEAT!" : "❌ No cheat"
      }`
    );
    return willCheat;
  }

  const chance = 0.6;
  const roll = Math.random();
  const willCheat = roll < chance;
  console.log(`  🎯 Above 60 credits - ${chance * 100}% chance to cheat`);
  console.log(
    `  🎲 Random roll: ${roll.toFixed(3)} ${
      willCheat ? "✅ CHEAT!" : "❌ No cheat"
    }`
  );
  return willCheat;
}

export async function POST(request: NextRequest) {
  try {
    const { sessionId } = await request.json();
    console.log("Roll request for session:", sessionId);

    if (!sessionId) {
      console.log("No session ID provided");
      return NextResponse.json(
        { error: "Session ID is required" },
        { status: 400 }
      );
    }

    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: { user: true },
    });

    console.log("Found session:", session);

    if (!session || !session.isActive) {
      console.log("Invalid or inactive session:", sessionId);
      return NextResponse.json(
        { error: "Invalid or inactive session" },
        { status: 400 }
      );
    }

    if (session.credits < 1) {
      console.log(
        "Insufficient credits for session:",
        sessionId,
        "Credits:",
        session.credits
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

    console.log("Deducted credit. New balance:", updatedSession.credits);
    console.log("Session stats - Total rolls:", updatedSession.totalRolls);

    // Generate initial result
    let symbols = generateRandomSymbols();
    let result = checkWin(symbols);

    // TEMPORARY: Force a win every 5th roll for testing cheating mechanism
    const rollCount = updatedSession.totalRolls;
    if (rollCount % 5 === 0) {
      console.log("🧪 TEST MODE: Forcing a win on roll", rollCount);
      symbols = ["W", "W", "W"] as [Symbol, Symbol, Symbol]; // Force watermelon win (40 credits)
      result = checkWin(symbols);
      console.log("🧪 Forced win result:", {
        symbols,
        isWin: result.isWin,
        reward: result.reward,
      });
    }

    console.log("Initial roll result:", {
      symbols,
      isWin: result.isWin,
      reward: result.reward,
    });

    // Apply cheating logic if player has high credits
    if (result.isWin && shouldCheat(updatedSession.credits)) {
      console.log("🎰 CHEATING ACTIVATED! 🎰");
      console.log(
        `Player has ${updatedSession.credits} credits - above cheating threshold`
      );
      console.log(
        `Cheating probability: ${updatedSession.credits <= 60 ? "30%" : "60%"}`
      );
      console.log("Original winning result:", {
        symbols,
        isWin: result.isWin,
        reward: result.reward,
      });

      // Re-roll ONCE (as per assignment requirements)
      console.log("🔄 Performing single re-roll as per assignment...");

      symbols = generateRandomSymbols();
      result = checkWin(symbols);

      console.log(`Re-roll result:`, {
        symbols,
        isWin: result.isWin,
        reward: result.reward,
      });

      if (result.isWin) {
        console.log("❌ Cheating failed - player still wins after re-roll");
      } else {
        console.log("✅ Cheating succeeded - player lost after re-roll");
      }

      console.log("Final result after cheating:", {
        symbols,
        isWin: result.isWin,
        reward: result.reward,
      });
    } else if (result.isWin) {
      console.log("🎉 Player won fairly - no cheating applied");
      console.log(
        `Credits: ${updatedSession.credits} (below cheating threshold of 40)`
      );
    } else {
      console.log("😔 Player lost - no cheating needed");
    }

    // Update session based on result
    if (result.isWin) {
      await prisma.session.update({
        where: { id: sessionId },
        data: {
          credits: { increment: result.reward },
          totalWins: { increment: 1 },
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

      console.log(
        "Player won! Added reward:",
        result.reward,
        "New balance:",
        updatedSession.credits + result.reward
      );
      console.log("Session stats - Total wins:", updatedSession.totalWins + 1);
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

      console.log(
        "Session stats - Total losses:",
        updatedSession.totalLosses + 1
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
    console.error("Failed to roll:", error);
    return NextResponse.json({ error: "Failed to roll" }, { status: 500 });
  }
}
