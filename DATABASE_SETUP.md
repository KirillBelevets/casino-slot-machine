# 🗄️ Database Setup Guide

This guide will help you set up PostgreSQL for the Casino Slot Machine application.

## 🎯 Prerequisites

- **Operating System**: macOS, Windows, or Linux
- **Node.js**: Version 18 or higher
- **npm**: Package manager for Node.js

## 🚀 Quick Setup (macOS with Homebrew)

### 1. Install PostgreSQL

```bash
# Install PostgreSQL
brew install postgresql

# Start PostgreSQL service
brew services start postgresql

# Verify installation
psql --version
```

### 2. Create Database

```bash
# Create the database
createdb casino_slot_machine

# Verify database creation
psql -l | grep casino_slot_machine
```

### 3. Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Edit .env with your database credentials
# DATABASE_URL="postgresql://your_username@localhost:5432/casino_slot_machine"
```

### 4. Run Database Setup

```bash
# Generate Prisma client
npm run db:generate

# Run database migrations
npm run db:migrate

# Seed database with test data
npm run db:seed
```

## 🐧 Linux (Ubuntu/Debian)

### 1. Install PostgreSQL

```bash
# Update package list
sudo apt update

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib

# Start and enable service
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Verify installation
psql --version
```

### 2. Configure PostgreSQL

```bash
# Switch to postgres user
sudo -u postgres psql

# Create database and user
CREATE DATABASE casino_slot_machine;
CREATE USER your_username WITH ENCRYPTED PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE casino_slot_machine TO your_username;
\q
```

### 3. Test Connection

```bash
# Test connection with your user
psql -U your_username -d casino_slot_machine -h localhost
```

## 🪟 Windows

### 1. Download PostgreSQL

- Visit [PostgreSQL Downloads](https://www.postgresql.org/download/windows/)
- Download the installer for Windows
- Run the installer and follow the setup wizard

### 2. Installation Steps

- Choose installation directory
- Set password for `postgres` user
- Keep default port (5432)
- Complete installation

### 3. Create Database

```bash
# Open pgAdmin or use psql
# Create database: casino_slot_machine
# Create user with appropriate permissions
```

## 🔧 Manual Database Setup

### 1. Connect to PostgreSQL

```bash
# Connect as postgres user
psql -U postgres

# Or connect to specific database
psql -U postgres -d postgres
```

### 2. Create Database and User

```sql
-- Create database
CREATE DATABASE casino_slot_machine;

-- Create user (replace with your username)
CREATE USER your_username WITH ENCRYPTED PASSWORD 'your_password';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE casino_slot_machine TO your_username;

-- Connect to the new database
\c casino_slot_machine

-- Grant schema privileges
GRANT ALL ON SCHEMA public TO your_username;

-- Exit
\q
```

### 3. Test Connection

```bash
# Test with your user
psql -U your_username -d casino_slot_machine -h localhost
```

## 🌍 Environment Configuration

### 1. Create .env File

```bash
# In your project root
touch .env
```

### 2. Add Database URL

```env
# .env file content
DATABASE_URL="postgresql://username:password@localhost:5432/casino_slot_machine"
NODE_ENV="development"
```

### 3. Update Credentials

Replace the placeholders:

- `username`: Your PostgreSQL username
- `password`: Your PostgreSQL password
- `localhost`: Database host (localhost for local development)
- `5432`: PostgreSQL port (default is 5432)
- `casino_slot_machine`: Database name

## 🗃️ Database Operations

### Generate Prisma Client

```bash
npm run db:generate
```

### Run Migrations

```bash
npm run db:migrate
```

### Reset Database

```bash
npm run db:reset
```

### Open Prisma Studio

```bash
npm run db:studio
```

### Seed Database

```bash
npm run db:seed
```

## 🔍 Troubleshooting

### Common Issues

#### 1. Connection Refused

```bash
# Check if PostgreSQL is running
brew services list | grep postgresql  # macOS
sudo systemctl status postgresql      # Linux
```

#### 2. Authentication Failed

```bash
# Check pg_hba.conf for authentication method
# Ensure password authentication is enabled
```

#### 3. Database Not Found

```bash
# List all databases
psql -U postgres -l

# Create if missing
createdb casino_slot_machine
```

#### 4. Permission Denied

```bash
# Grant all privileges
GRANT ALL PRIVILEGES ON DATABASE casino_slot_machine TO your_username;
GRANT ALL ON SCHEMA public TO your_username;
```

### Reset Everything

```bash
# Stop PostgreSQL
brew services stop postgresql  # macOS
sudo systemctl stop postgresql # Linux

# Start PostgreSQL
brew services start postgresql  # macOS
sudo systemctl start postgresql # Linux

# Drop and recreate database
dropdb casino_slot_machine
createdb casino_slot_machine

# Run migrations and seed
npm run db:migrate
npm run db:seed
```

## 📊 Database Schema

After running migrations, you'll have these tables:

### Users Table

```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  totalCredits INTEGER DEFAULT 0,
  totalSessions INTEGER DEFAULT 0,
  totalWinnings INTEGER DEFAULT 0,
  createdAt TIMESTAMP DEFAULT NOW(),
  lastActiveAt TIMESTAMP DEFAULT NOW()
);
```

### Sessions Table

```sql
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  userId TEXT REFERENCES users(id),
  credits INTEGER DEFAULT 10,
  isActive BOOLEAN DEFAULT true,
  createdAt TIMESTAMP DEFAULT NOW(),
  endedAt TIMESTAMP,
  finalCredits INTEGER,
  totalRolls INTEGER DEFAULT 0,
  totalWins INTEGER DEFAULT 0,
  totalLosses INTEGER DEFAULT 0
);
```

### Transactions Table

```sql
CREATE TABLE transactions (
  id TEXT PRIMARY KEY,
  userId TEXT REFERENCES users(id),
  sessionId TEXT REFERENCES sessions(id),
  type TEXT NOT NULL,
  amount INTEGER NOT NULL,
  balance INTEGER NOT NULL,
  createdAt TIMESTAMP DEFAULT NOW()
);
```

## 🎯 Next Steps

After successful database setup:

1. **Start Development Server**

   ```bash
   npm run dev
   ```

2. **Test the Application**

   - Open [http://localhost:3000](http://localhost:3000)
   - Create a new game session
   - Test the slot machine functionality

3. **Monitor Database**

   ```bash
   # Open Prisma Studio
   npm run db:studio
   ```

4. **Check Logs**
   - Monitor console output for database operations
   - Verify transaction logging is working

## 🆘 Need Help?

If you encounter issues:

1. Check the troubleshooting section above
2. Verify PostgreSQL service is running
3. Confirm database credentials in `.env`
4. Check console logs for specific error messages
5. Ensure all dependencies are installed

---

**🎰 Happy Database Setup! 🎰**

_Your casino slot machine is now ready for persistent data storage!_
