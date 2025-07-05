#!/bin/bash

echo "Setting up local development environment..."

# Create .env file for local development
cat > .env << EOF
# Local Development - SQLite
DATABASE_URL="file:./dev.db"

# NextAuth
NEXTAUTH_SECRET="local-development-secret-key"
NEXTAUTH_URL="http://localhost:3000"
EOF

echo "✅ Local .env file created with SQLite configuration"
echo "📝 To switch back to production PostgreSQL, update DATABASE_URL in .env"
echo "🚀 Run 'npm run dev' to start local development" 