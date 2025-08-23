import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function checkDatabase() {
  console.log("🔍 Checking Casino Slot Machine Database...");
  console.log("==========================================");

  try {
    // Check if we can connect
    await prisma.$connect();
    console.log("✅ Database connection successful");

    // Check tables exist and are accessible
    const userCount = await prisma.user.count();
    const sessionCount = await prisma.session.count();
    const transactionCount = await prisma.transaction.count();

    console.log("📊 Database Status:");
    console.log(`   Users: ${userCount}`);
    console.log(`   Sessions: ${sessionCount}`);
    console.log(`   Transactions: ${transactionCount}`);

    if (userCount > 0) {
      console.log("\n👥 User Details:");
      const users = await prisma.user.findMany({
        include: {
          sessions: {
            include: {
              transactions: true,
            },
          },
        },
      });

      users.forEach((user) => {
        console.log(`   User ID: ${user.id}`);
        console.log(`   Total Credits: ${user.totalCredits}`);
        console.log(`   Total Sessions: ${user.totalSessions}`);
        console.log(`   Total Winnings: ${user.totalWinnings}`);
        console.log(`   Created: ${user.createdAt.toISOString()}`);
        console.log(`   Last Active: ${user.lastActiveAt.toISOString()}`);

        if (user.sessions.length > 0) {
          console.log(`   Sessions: ${user.sessions.length}`);
          user.sessions.forEach((session) => {
            console.log(
              `     Session ${session.id}: ${session.credits} credits, ${
                session.isActive ? "Active" : "Closed"
              }`
            );
            if (session.transactions.length > 0) {
              console.log(
                `       Transactions: ${session.transactions.length}`
              );
            }
          });
        }
        console.log("");
      });
    }

    console.log("🎯 To test the application:");
    console.log("1. Start the dev server: npm run dev");
    console.log("2. Open http://localhost:3000");
    console.log("3. Create a new game session");
    console.log("4. Play a few rounds");
    console.log("5. Cash out and check this script again");
    console.log("6. Restart the server and verify data persists");
  } catch (error) {
    console.error("❌ Database check failed:", error);
    console.log("\n🔧 Troubleshooting:");
    console.log("1. Ensure PostgreSQL is running");
    console.log("2. Check .env file has correct DATABASE_URL");
    console.log("3. Run: npm run db:migrate");
    console.log("4. Run: npm run db:generate");
  } finally {
    await prisma.$disconnect();
  }
}

checkDatabase();
