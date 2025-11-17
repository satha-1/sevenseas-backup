# SevenSeas Agreements Service

A microservice for managing agreements in the SevenSeas real estate system.

## 🐳 Docker Setup

### Prerequisites
- Docker and Docker Compose installed
- MongoDB connection string (can use the included MongoDB container)

### Quick Start

1. **Clone and navigate to the agreements module:**
   ```bash
   cd sevenseas-agreements-module
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your actual configuration values
   ```

3. **Build and run with Docker Compose:**
   ```bash
   # Build and start all services (agreements + MongoDB)
   docker-compose up -d

   # View logs
   docker-compose logs -f agreements-service

   # Stop services
   docker-compose down
   ```

### Individual Docker Commands

**Build the image:**
```bash
docker build -t sevenseas-agreements .
```

**Run the container:**
```bash
docker run -d \
  --name agreements-service \
  -p 5003:5003 \
  --env-file .env \
  sevenseas-agreements
```

**View logs:**
```bash
docker logs agreements-service
```

**Stop and remove:**
```bash
docker stop agreements-service
docker rm agreements-service
```

### Development with Docker

For development with auto-reload:
```bash
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up
```

## 📋 API Endpoints

- **Health Check:** `GET /api/health`
- **Agreements:** `GET|POST|PUT|DELETE /api/agreements`
- **Discount Requests:** `GET|POST|PUT|DELETE /api/discount-requests`

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Application environment | `development` |
| `PORT` | Server port | `5003` |
| `MONGO_URI` | MongoDB connection string | Required |
| `JWT_SECRET` | JWT signing secret | Required |
| `JWT_EXPIRE` | JWT expiration time | `30d` |

### Docker Compose Services

- **agreements-service:** Main application service
- **mongodb:** Database service with persistent volume

## 🏥 Health Monitoring

The service includes a health check endpoint at `/api/health` that returns:
- Service status
- Timestamp
- Uptime
- Service name

Docker health checks run every 30 seconds to ensure the service is responsive.

## 📁 Project Structure

```
sevenseas-agreements-module/
├── config/          # Configuration files
├── controllers/     # Route controllers
├── middleware/      # Custom middleware
├── models/         # Database models
├── routes/         # API routes
├── utils/          # Utility functions
├── Dockerfile      # Docker image configuration
├── docker-compose.yml  # Multi-container setup
└── .env.example    # Environment template
```

## 🚀 Production Deployment

For production deployment:

1. Use proper environment variables
2. Set `NODE_ENV=production`
3. Use a production-grade MongoDB instance
4. Configure proper logging and monitoring
5. Set up reverse proxy (nginx) for SSL termination
6. Use secrets management for sensitive configuration

## 🔍 Troubleshooting

**Service won't start:**
- Check environment variables in `.env`
- Verify MongoDB connection
- Check Docker logs: `docker-compose logs agreements-service`

**Database connection issues:**
- Ensure MongoDB is running
- Verify `MONGO_URI` format
- Check network connectivity between containers

**Port conflicts:**
- Change port mapping in docker-compose.yml
- Update PORT environment variable accordingly