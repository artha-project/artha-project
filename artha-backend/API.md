# 📡 Artha Backend API Documentation

Base URL: `http://localhost:4000/api` (development)

## Authentication

### Register User
```
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe",
  "phone": "+919876543210",
  "currentStatus": "college",
  "state": "Telangana",
  "preferredLanguage": "english"
}

Response: {
  "user": {...},
  "token": "eyJhbGciOiJIUzI1..."
}
```

### Login
```
POST /auth/login

{
  "email": "user@example.com",
  "password": "password123"
}

Response: {
  "user": {...},
  "token": "eyJhbGciOiJIUzI1..."
}
```

### Get Profile
```
GET /auth/me
Authorization: Bearer <token>

Response: {
  "id": "uuid",
  "email": "user@example.com",
  "name": "John Doe",
  ...
}
```

## Test Assessment

### Start Test
```
POST /test/start
Authorization: Bearer <token>

Response: {
  "testId": "uuid",
  "questions": [...]
}
```

### Save Response
```
POST /test/:testId/response
Authorization: Bearer <token>

{
  "questionId": "uuid",
  "answer": 2
}
```

### Submit Test
```
POST /test/:testId/submit
Authorization: Bearer <token>

Response: {
  "testId": "uuid",
  "rawScores": {...},
  "percentiles": {...},
  "topExams": [...]
}
```

### Get Test Result
```
GET /test/:testId/result
Authorization: Bearer <token>
```

## Payments

### Create Order
```
POST /payment/create-order
Authorization: Bearer <token>

{
  "packageType": "premium"
}

Response: {
  "orderId": "order_xxx",
  "amount": 79900,
  "currency": "INR",
  "key": "rzp_xxx"
}
```

### Verify Payment
```
POST /payment/verify
Authorization: Bearer <token>

{
  "orderId": "order_xxx",
  "paymentId": "pay_xxx",
  "signature": "signature_xxx"
}
```

## Counseling

### Book Session
```
POST /counseling/book
Authorization: Bearer <token>

{
  "sessionType": "career",
  "scheduledAt": "2026-02-25T10:00:00Z"
}
```

### Get My Sessions
```
GET /counseling/sessions
Authorization: Bearer <token>
```

### Get Available Slots
```
GET /counseling/available-slots
```

## Dashboard

### Get Overview
```
GET /dashboard/overview
Authorization: Bearer <token>

Response: {
  "user": {...},
  "daysSinceTest": 15,
  "subscription": {...},
  "progress": {...}
}
```

### Get Roadmap
```
GET /dashboard/roadmap
Authorization: Bearer <token>
```

### Get Progress
```
GET /dashboard/progress
Authorization: Bearer <token>
```

## Exams

### Get All Exams
```
GET /exam
Optional query: ?category=banking
```

### Get Exam by ID
```
GET /exam/:id
```

## Error Responses

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request"
}
```

## Rate Limiting

- 10 requests per minute per IP
- Returns 429 if exceeded
