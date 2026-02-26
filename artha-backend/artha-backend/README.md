# 🎯 ARTHA BACKEND - Complete NestJS + PostgreSQL API

Production-ready backend for Artha Career Guidance Platform.

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Setup environment variables
cp .env.example .env
# Edit .env with your database credentials

# 3. Generate Prisma Client
npm run prisma:generate

# 4. Run migrations
npm run prisma:migrate

# 5. Seed database (optional)
npm run seed

# 6. Start development server
npm run start:dev
```

## 📦 Tech Stack

- **NestJS** - Backend framework
- **PostgreSQL** - Database (via Prisma ORM)
- **JWT** - Authentication
- **Razorpay** - Payments
- **Resend** - Email service
- **TypeScript** - Type safety

## 🔗 API Endpoints

### Auth
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me

### Test
- POST /api/test/start
- POST /api/test/:id/response
- POST /api/test/:id/submit
- GET /api/test/:id/result

### Payment
- POST /api/payment/create-order
- POST /api/payment/verify

### Dashboard
- GET /api/dashboard/overview
- GET /api/dashboard/roadmap
- GET /api/dashboard/progress

### Counseling
- POST /api/counseling/book
- GET /api/counseling/sessions
- GET /api/counseling/available-slots

### Admin
- GET /api/admin/users
- GET /api/admin/analytics
- PUT /api/admin/users/:id

## 📁 Project Structure

```
src/
├── auth/           # Authentication module
├── test/           # Test assessment module
├── payment/        # Razorpay integration
├── counseling/     # Mental health booking
├── dashboard/      # User dashboard APIs
├── admin/          # Admin panel APIs
├── exam/           # Exam database
├── report/         # Report generation
├── prisma/         # Database service
└── common/         # Shared utilities
```

## 🔒 Environment Variables

See `.env.example` for all required variables.

## 📊 Database Schema

13 tables with complete relationships - see `prisma/schema.prisma`

## 🧪 Deployment

Ready for Railway, Render, or AWS deployment.

