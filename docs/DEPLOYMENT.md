# Deployment Guide: ZeroTrustPC

This document outlines the steps and configuration required for deploying ZeroTrustPC to a production environment (e.g., AWS EC2).

## 🚀 Quick Start (Production)

The application is containerized using Docker and can be orchestrated with Docker Compose.

### 1. Prerequisites
- An AWS EC2 instance (Ubuntu recommended).
- Docker and Docker Compose installed on the instance.
- A domain name (optional, but recommended for SSL/HTTPS).
- A managed PostgreSQL database (e.g., AWS RDS) or a self-hosted PostgreSQL instance.
- A managed Redis instance (e.g., AWS ElastiCache) or a self-hosted Redis instance.

### 2. Environment Configuration

Before deployment, ensure you have a `.env` file on the production server. **Do not commit your production `.env` file to version control.**

Use the template below to create your `.env` file.

#### Backend Variables (`backend/.env`)
| Variable | Description | Example |
|----------|-------------|---------|
| `DB_USERNAME` | PostgreSQL username | `postgres` |
| `DB_PASSWORD` | PostgreSQL password | `secure_password` |
| `DB_NAME` | Database name | `zerotrustpc` |
| `DB_HOST` | Database host (e.g., RDS endpoint) | `db.example.com` |
| `DB_PORT` | Database port | `5432` |
| `JWT_SECRET` | Secret for signing JWT tokens | `super-secret-long-string` |
| `REDIS_HOST` | Redis host | `redis.example.com` |
| `REDIS_PORT` | Redis port | `6379` |
| `PORT` | Backend application port | `3000` |

#### Frontend Variables (`frontend/.env.production`)
| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | The backend API URL | `https://api.example.com` |

### 3. Deployment Steps

1. **Clone the repository** on your server.
2. **Setup environment variables** in both `backend/` and `frontend/` directories.
3. **Build and run with Docker Compose**:
   ```bash
   docker-compose up -d --build
   ```
4. **Verify the deployment**:
   - Check backend logs: `docker logs zerotrustpc-backend`
   - Check frontend logs: `docker logs zerotrustpc-frontend`
   - Access the application via your domain.

## 🛠️ Security & Maintenance

- **SSL/HTTPS**: It is highly recommended to use a reverse proxy like **Nginx** or **Caddy** on your EC2 instance to handle SSL termination via Let's Encrypt.
- **Database Migrations**: Always run migrations before updating the backend code in production.
- **Backups**: Ensure your database and Redis instances have regular automated backups enabled.
- **Monitoring**: Consider setting up tools like CloudWatch or Prometheus to monitor system health.

## 🔄 Database Migration Strategy

To ensure data integrity during schema changes in production, follow these principles:

1. **Never use `sync: true` in TypeORM production settings.** Always use migrations.
2. **Generate Migrations locally**:
   - Run `npm run migration:generate -- name=DescriptionOfChange` (ensure you have a script for this).
3. **Review Migrations**: Carefully inspect the generated SQL before applying it.
4. **Run Migrations during Deployment**:
   - The deployment pipeline (or a manual step) should execute `npm run migration:run` on the backend container before the new application version starts serving traffic.
   - For zero-downtime, ensure migrations are "backward compatible" (e.g., adding columns is safe, but renaming/deleting columns requires a multi-phase approach).
