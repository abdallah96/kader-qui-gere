# K-Gère Setup Guide

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- PostgreSQL database running
- npm or yarn package manager

### 1. Environment Configuration

Copy the `.env.example` file to `.env` and configure your environment variables:

```bash
cp .env.example .env
```

Edit `.env` file:
```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/restaurant_db"

# Next Auth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"
```

### 2. Database Setup

1. Create a PostgreSQL database:
```bash
createdb restaurant_db
```

2. Install dependencies:
```bash
npm install
```

3. Generate Prisma client:
```bash
npx prisma generate
```

4. Push database schema:
```bash
npx prisma db push
```

5. Seed the database with sample data:
```bash
npm run db:seed
```

### 3. Run the Application

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## 🔐 Default Login Credentials

After seeding the database, you can use these credentials to log in:

- **Admin**: `admin@restaurant.com` / `password123`
- **Waiter**: `waiter@restaurant.com` / `password123`
- **Kitchen**: `kitchen@restaurant.com` / `password123`

## 🛠️ Development Commands

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema to database
- `npm run db:studio` - Open Prisma Studio
- `npm run db:seed` - Seed database with sample data

## 📝 Features Fixed

This setup includes fixes for:

1. **Order Creation Issues**: ✅ Fixed missing userId in order creation
2. **Authentication**: ✅ Added proper authentication middleware
3. **Database Relations**: ✅ Ensured proper restaurant-specific data filtering
4. **Error Handling**: ✅ Enhanced error handling throughout the application
5. **Stock Management**: ✅ Automatic stock level updates when orders are created
6. **Session Management**: ✅ Proper TypeScript types for NextAuth sessions

## 🐛 Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Check DATABASE_URL format
- Verify database permissions

### Authentication Issues
- Ensure NEXTAUTH_SECRET is set
- Check if users are seeded properly
- Verify password hashing

### Build Issues
- Run `npx prisma generate` after any schema changes
- Clear Next.js cache: `rm -rf .next`
- Reinstall dependencies: `rm -rf node_modules && npm install`

## 🔧 Configuration Notes

1. **Environment Variables**: Never commit `.env` files to version control
2. **Database**: Use a separate database for production
3. **Authentication**: Change default passwords in production
4. **Security**: Use strong NEXTAUTH_SECRET in production