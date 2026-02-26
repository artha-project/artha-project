# 🚀 Artha Backend Deployment Guide

## Local Development Setup

### Prerequisites
- Node.js 18+ installed
- PostgreSQL 14+ installed and running
- Git installed

### Step-by-Step Setup

```bash
# 1. Install dependencies
npm install

# 2. Setup environment variables
cp .env.example .env
# Edit .env with your credentials:
# - DATABASE_URL (PostgreSQL connection string)
# - JWT_SECRET (generate a secure random string)
# - RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET
# - RESEND_API_KEY (for emails)

# 3. Generate Prisma Client
npm run prisma:generate

# 4. Run database migrations
npm run prisma:migrate

# 5. Seed database with sample data
npm run seed

# 6. Start development server
npm run start:dev
```

Server will start on http://localhost:4000/api

## Production Deployment

### Option 1: Railway (Recommended for MVP)

1. **Create Railway Account**: https://railway.app
2. **Install Railway CLI**:
   ```bash
   npm install -g @railway/cli
   ```

3. **Deploy**:
   ```bash
   railway login
   railway init
   railway up
   ```

4. **Add PostgreSQL**:
   - Go to Railway dashboard
   - Click "New" → "Database" → "PostgreSQL"
   - Copy DATABASE_URL to environment variables

5. **Set Environment Variables** in Railway dashboard:
   ```
   DATABASE_URL=<from railway postgres>
   JWT_SECRET=your-production-secret-min-32-chars
   RAZORPAY_KEY_ID=rzp_live_xxxxx
   RAZORPAY_KEY_SECRET=your_live_secret
   RESEND_API_KEY=re_xxxxx
   FRONTEND_URL=https://your-frontend.vercel.app
   NODE_ENV=production
   ```

6. **Run Migrations**:
   ```bash
   railway run npm run prisma:deploy
   ```

### Option 2: Render

1. **Create Render Account**: https://render.com
2. **Create PostgreSQL Database** first
3. **Create Web Service**:
   - Connect your GitHub repo
   - Build Command: `npm install && npm run prisma:generate && npm run build`
   - Start Command: `npm run prisma:deploy && npm run start:prod`
   - Add environment variables (same as Railway)

### Option 3: AWS (For Scale)

1. **Database**: Use AWS RDS PostgreSQL
2. **Compute**: Deploy on AWS ECS or EC2
3. **Load Balancer**: ALB for high availability
4. **CDN**: CloudFront for static assets

```bash
# Build for production
npm run build

# Start production server
npm run start:prod
```

## Environment Variables Reference

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| DATABASE_URL | Yes | PostgreSQL connection string | postgresql://user:pass@host:5432/db |
| JWT_SECRET | Yes | Secret for JWT tokens (min 32 chars) | your-super-secret-key-here |
| JWT_EXPIRES_IN | No | JWT expiry time | 7d |
| RAZORPAY_KEY_ID | Yes | Razorpay API key ID | rzp_test_xxxxx |
| RAZORPAY_KEY_SECRET | Yes | Razorpay secret | your_secret |
| FRONTEND_URL | Yes | Frontend URL for CORS | http://localhost:3000 |
| RESEND_API_KEY | Yes | Resend email API key | re_xxxxx |
| FROM_EMAIL | Yes | Sender email address | noreply@artha.in |
| PORT | No | Server port | 4000 |
| NODE_ENV | No | Environment | production |

## Database Migrations

### Create a new migration
```bash
npm run prisma:migrate -- --name your_migration_name
```

### Apply migrations in production
```bash
npm run prisma:deploy
```

### View database in Prisma Studio
```bash
npm run prisma:studio
```

## Monitoring & Logs

### Railway Logs
```bash
railway logs
```

### Render Logs
Available in Render dashboard → Logs tab

### Production Health Check
```bash
curl https://your-api.railway.app/api/health
```

## Scaling

### Railway Auto-Scaling
- Automatically scales based on load
- Supports horizontal scaling
- Pay only for what you use

### Manual Scaling
1. Increase instance size in Railway/Render dashboard
2. Add read replicas for database
3. Implement Redis caching for frequent queries

## Security Checklist

- [ ] Change JWT_SECRET to strong random string (32+ chars)
- [ ] Use RAZORPAY live keys (not test keys)
- [ ] Enable HTTPS (automatic on Railway/Render)
- [ ] Set NODE_ENV=production
- [ ] Enable rate limiting (already configured)
- [ ] Use environment variables for all secrets
- [ ] Enable database connection pooling
- [ ] Set up error monitoring (Sentry recommended)

## Backup Strategy

### Automated Backups
- **Railway**: Automatic daily backups
- **Render**: Automatic daily backups
- **Manual**: Use `pg_dump` for custom backups

```bash
# Manual backup
pg_dump $DATABASE_URL > backup.sql

# Restore backup
psql $DATABASE_URL < backup.sql
```

## Troubleshooting

### Database Connection Issues
```bash
# Test database connection
npx prisma db pull
```

### Migration Errors
```bash
# Reset database (⚠️ deletes all data)
npx prisma migrate reset

# Generate fresh migration
npx prisma migrate dev
```

### Port Already in Use
```bash
# Change port in .env
PORT=5000
```

## Support

For issues, check:
1. Backend logs: `railway logs` or Render dashboard
2. Database status: Prisma Studio
3. Environment variables: Verify all are set correctly

## Performance Optimization

- Use connection pooling (Prisma handles this)
- Add Redis for caching (optional for MVP)
- Enable gzip compression
- Use CDN for static assets
- Monitor query performance with Prisma query logging
