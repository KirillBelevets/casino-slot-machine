#!/bin/bash

echo "🎰 Setting up PostgreSQL database for Casino Slot Machine"
echo "=================================================="

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed."
    echo "Please install PostgreSQL first:"
    echo ""
    echo "On macOS (using Homebrew):"
    echo "  brew install postgresql"
    echo "  brew services start postgresql"
    echo ""
    echo "On Ubuntu/Debian:"
    echo "  sudo apt update"
    echo "  sudo apt install postgresql postgresql-contrib"
    echo "  sudo systemctl start postgresql"
    echo "  sudo systemctl enable postgresql"
    echo ""
    echo "On Windows:"
    echo "  Download from: https://www.postgresql.org/download/windows/"
    exit 1
fi

echo "✅ PostgreSQL is installed"

# Check if PostgreSQL service is running
if ! pg_isready -q; then
    echo "❌ PostgreSQL service is not running."
    echo "Please start PostgreSQL service first."
    exit 1
fi

echo "✅ PostgreSQL service is running"

# Create database if it doesn't exist
echo "Creating database 'casino_slot_machine'..."
createdb casino_slot_machine 2>/dev/null || echo "Database already exists"

echo "✅ Database 'casino_slot_machine' is ready"

echo ""
echo "🎯 Next steps:"
echo "1. Update .env file with your database credentials:"
echo "   DATABASE_URL=\"postgresql://username:password@localhost:5432/casino_slot_machine\""
echo ""
echo "2. Run database migrations:"
echo "   npx prisma migrate dev --name init"
echo ""
echo "3. Start the development server:"
echo "   npm run dev"
echo ""
echo "🎰 Happy gaming!"
