# ⚡ Artha Backend - Quick Start (4 Minutes)

## 🚀 Fastest Way to Get Running

```bash
# 1. Clone/Download this repo
cd artha-backend

# 2. Install everything
npm install

# 3. Setup database (PostgreSQL)
# Create a database called 'artha'
createdb artha

# 4. Create .env file
cat > .env << 'ENVEOF'
DATABASE_URL="postgresql://postgres:password@localhost:5432/artha?schema=public"
JWT_SECRET="artha-super-secret-key-change-this-in-production-min-32-chars"
RAZORPAY_KEY_ID="rzp_test_get_from_razorpay"
RAZORPAY_KEY_SECRET="get_from_razorpay_dashboard"
FRONTEND_URL="http://localhost:3000"
RESEND_API_KEY="re_get_from_resend_dashboard"
FROM_EMAIL="noreply@artha.in"
PORT=4000
NODE_ENV="development"
ENVEOF

# 5. Generate Prisma client & migrate
npm run prisma:generate
npm run prisma:migrate

# 6. Seed database with sample data
npm run seed

# 7. Start server
npm run start:dev
```

## ✅ API Should be Running

Visit: http://localhost:4000/api

## 🧪 Test the API

### Register a user
```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User",
    "currentStatus": "college"
  }'
```

### Login
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

## 📁 Project Structure

```
src/
├── auth/           ← Authentication (signup, login, JWT)
├── test/           ← Readiness test API
├── payment/        ← Razorpay payments
├── counseling/     ← Mental health bookings
├── dashboard/      ← User dashboard data
├── exam/           ← Exam database
├── prisma/         ← Database client
└── main.ts         ← Entry point
```

## 🔑 Get API Keys

1. **Razorpay**: https://dashboard.razorpay.com/app/keys
2. **Resend** (email): https://resend.com/api-keys

## 🐛 Common Issues

### Port already in use
```bash
# Change PORT in .env to 5000
```

### Database connection failed
```bash
# Make sure PostgreSQL is running
brew services start postgresql  # Mac
sudo service postgresql start   # Linux
```

### Prisma errors
```bash
# Delete and recreate database
dropdb artha
createdb artha
npm run prisma:migrate
```

## 🚀 Deploy to Production

**Fastest: Railway**
```bash
npm install -g @railway/cli
railway login
railway init
railway up
```

Done! Your backend is live in 2 minutes.

## 📚 Full Documentation

- [Complete Deployment Guide](./DEPLOYMENT.md)
- [API Documentation](./API.md)
- [README](./README.md)
