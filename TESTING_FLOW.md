# 🧪 Testing Flow for PostgreSQL Implementation

This document outlines the manual testing process to verify that our casino slot machine properly saves and retrieves data from PostgreSQL.

## 🎯 **Test Objective**

Verify that:
1. ✅ **User accounts are created** in the database
2. ✅ **Game sessions are tracked** with proper statistics
3. ✅ **Credits are properly saved** to user accounts after cashout
4. ✅ **Data persists** across server restarts
5. ✅ **Transaction history** is maintained

## 🚀 **Step-by-Step Testing**

### **Phase 1: Initial Setup**
```bash
# 1. Start the application
npm run dev

# 2. Check database is empty
npm run db:check
```

**Expected Result**: Database should show 0 users, 0 sessions, 0 transactions

### **Phase 2: Create First Session**
1. Open [http://localhost:3000](http://localhost:3000)
2. Click **"NEW GAME"** button
3. Verify session starts with 10 credits
4. Check console logs for database operations

**Expected Result**: 
- New user and session created in database
- Starting credits: 10
- Session status: Active

### **Phase 3: Play Several Rounds**
1. Click **"PULL (1 Credit)"** multiple times
2. Watch credits decrease (9, 8, 7...)
3. Note any wins and credit increases
4. Check console for cheating mechanism logs

**Expected Result**:
- Credits decrease by 1 per roll
- Session statistics update (totalRolls, totalWins, totalLosses)
- Transaction records created for each roll

### **Phase 4: Cash Out**
1. When ready, click **"CASH OUT"**
2. Verify session closes
3. Check final credit amount
4. Note session statistics displayed

**Expected Result**:
- Session becomes inactive
- Credits saved to user account
- Session statistics shown (rolls, wins, losses, duration)

### **Phase 5: Verify Database State**
```bash
# Check database after cashout
npm run db:check
```

**Expected Result**:
- 1 user with totalCredits > 0
- 1 closed session with finalCredits
- Multiple transactions (SESSION_START, ROLL_COST, WIN_REWARD, CASHOUT)

### **Phase 6: Test Persistence**
1. **Stop the server** (Ctrl+C)
2. **Start the server** again (`npm run dev`)
3. **Check database** (`npm run db:check`)
4. **Verify data remains**

**Expected Result**: All data should persist across server restarts

### **Phase 7: Create New Session**
1. Click **"NEW GAME"** again
2. Verify new user/session created
3. Check database for multiple users

**Expected Result**: 
- Second user account created
- New session with 10 credits
- Previous user data unchanged

## 🔍 **What to Look For**

### **Console Logs**
- Database connection messages
- User creation logs
- Session creation logs
- Transaction creation logs
- Cheating mechanism logs

### **Database State**
- Users table: Should show user accounts
- Sessions table: Should show game sessions
- Transactions table: Should show all credit movements

### **UI Behavior**
- Credits update correctly
- Session statistics display
- Cashout process completes
- New game creates fresh session

## ❌ **Common Issues & Solutions**

### **Database Connection Failed**
```bash
# Check PostgreSQL is running
brew services list | grep postgresql  # macOS
sudo systemctl status postgresql      # Linux

# Verify .env file
cat .env
```

### **Migration Errors**
```bash
# Reset and recreate database
npm run db:reset
npm run db:migrate
```

### **Prisma Client Issues**
```bash
# Regenerate Prisma client
npm run db:generate
```

## 🎉 **Success Criteria**

The implementation is working correctly when:

1. ✅ **Users are created** in the database
2. ✅ **Sessions track** all game activity
3. ✅ **Credits are saved** after cashout
4. ✅ **Data persists** across server restarts
5. ✅ **Transaction history** is complete
6. ✅ **Multiple users** can play independently
7. ✅ **Session statistics** are accurate

## 🚀 **Next Steps After Testing**

Once testing is successful:

1. **Commit the working implementation**
2. **Document any issues found**
3. **Consider performance optimizations**
4. **Plan production deployment**

---

**🎰 Test thoroughly and enjoy your persistent casino slot machine! 🎰**
