# Deployment Guide

## 🚀 Local Development Setup

### Option 1: Quick Start with Docker (Recommended)

```bash
# 1. Clone and navigate
cd order-management-api

# 2. Build and start services
docker-compose up -d

# 3. Wait for services to be healthy
docker-compose ps

# 4. Run migrations
docker exec order-management-api npm run db:migrate

# 5. Test API
curl http://localhost:5000/health

# 6. View logs
docker-compose logs -f api

# Stop services
docker-compose down
```

### Option 2: Manual Setup (Without Docker)

```bash
# 1. Install dependencies
npm install

# 2. Create MySQL database
mysql -u root -p
CREATE DATABASE order_management;
EXIT;

# 3. Configure environment
cp .env.example .env
# Edit .env with your database credentials

# 4. Run migrations
npm run db:migrate

# 5. Start server (development)
npm run dev

# Server runs on http://localhost:5000
```

---

## 🌐 Cloud Deployment

### Option 1: AWS EC2 + RDS

#### Prerequisites
- AWS Account
- EC2 instance (t3.micro or larger)
- RDS instance (MySQL 8.0)

#### Deployment Steps

```bash
# 1. Connect to EC2 instance
ssh -i your-key.pem ec2-user@your-instance-ip

# 2. Install Node.js
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs

# 3. Install PM2 (process manager)
sudo npm install -g pm2

# 4. Clone repository
git clone https://github.com/yourname/order-management-api.git
cd order-management-api

# 5. Install dependencies
npm install

# 6. Configure environment
cp .env.example .env
nano .env # Set production values

# 7. Run migrations
npm run db:migrate

# 8. Start with PM2
pm2 start src/index.js --name "order-api"
pm2 save
pm2 startup

# 9. Setup Nginx reverse proxy
sudo yum install -y nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# Configure /etc/nginx/conf.d/order-api.conf
```

**Nginx Configuration:**
```nginx
upstream order_api {
    server localhost:5000;
}

server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://order_api;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Test and reload Nginx
sudo nginx -t
sudo systemctl reload nginx

# Enable HTTPS with Let's Encrypt
sudo yum install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

---

### Option 2: Heroku

```bash
# 1. Install Heroku CLI
# https://devcenter.heroku.com/articles/heroku-cli

# 2. Login to Heroku
heroku login

# 3. Create Heroku app
heroku create your-app-name

# 4. Set environment variables
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your_secret_key_min_32_chars
heroku config:set DB_HOST=your-db-host
heroku config:set DB_USER=your-db-user
heroku config:set DB_PASSWORD=your-db-password
heroku config:set DB_NAME=order_management

# 5. Add MySQL add-on (JawsDB)
heroku addons:create jawsdb-maria:kitefin

# 6. Deploy
git push heroku main

# 7. Run migrations
heroku run npm run db:migrate

# View logs
heroku logs --tail

# Monitor app
heroku ps
```

**Procfile:**
```
web: node src/index.js
```

---

### Option 3: DigitalOcean App Platform

```bash
# 1. Create app.yaml
```
```yaml
name: order-management-api
services:
- github:
    branch: main
    repo: yourusername/order-management-api
  http_port: 5000
  update_command: npm install && npm run db:migrate
  build_command: npm install
  envs:
  - key: NODE_ENV
    value: production
  - key: JWT_SECRET
    value: ${JWT_SECRET}
  - key: DB_HOST
    value: ${db.HOSTNAME}
  - key: DB_USER
    value: ${db.USERNAME}
  - key: DB_PASSWORD
    value: ${db.PASSWORD}
  - key: DB_NAME
    value: order_management
databases:
- engine: MYSQL
  name: db
  version: "8"
```

```bash
# 2. Deploy using doctl CLI
doctl apps create --spec app.yaml
```

---

### Option 4: Google Cloud Run (Serverless)

```bash
# 1. Build Docker image
docker build -t order-management-api .

# 2. Tag image
docker tag order-management-api gcr.io/YOUR_PROJECT_ID/order-management-api

# 3. Push to Container Registry
docker push gcr.io/YOUR_PROJECT_ID/order-management-api

# 4. Deploy to Cloud Run
gcloud run deploy order-management-api \
  --image gcr.io/YOUR_PROJECT_ID/order-management-api \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars NODE_ENV=production,DB_HOST=YOUR_DB_HOST,JWT_SECRET=YOUR_SECRET

# View service
gcloud run services list
```

---

## 📋 Pre-Deployment Checklist

- [ ] **Environment Variables**
  - [ ] Strong `JWT_SECRET` (min 32 chars)
  - [ ] Database credentials secured
  - [ ] Allowed CORS origins configured
  - [ ] NODE_ENV set to production

- [ ] **Security**
  - [ ] HTTPS enabled
  - [ ] Rate limiting configured
  - [ ] Database backups configured
  - [ ] Secrets manager (AWS Secrets, Vault) setup

- [ ] **Database**
  - [ ] Migrations run successfully
  - [ ] Database backup schedule created
  - [ ] Connection pooling configured
  - [ ] Indexes verified

- [ ] **Monitoring**
  - [ ] Logging service configured (Sentry, CloudWatch)
  - [ ] Error tracking enabled
  - [ ] Performance monitoring setup
  - [ ] Uptime monitoring configured

- [ ] **Testing**
  - [ ] All tests pass
  - [ ] Integration tests run
  - [ ] Load testing performed
  - [ ] Security scan completed

- [ ] **Performance**
  - [ ] Response times acceptable
  - [ ] Database queries optimized
  - [ ] Caching configured
  - [ ] CDN setup (if applicable)

- [ ] **Documentation**
  - [ ] API documentation reviewed
  - [ ] Deployment steps documented
  - [ ] Rollback procedure documented
  - [ ] Team trained

---

## 🔄 CI/CD Pipeline Setup

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    services:
      mysql:
        image: mysql:8.0
        env:
          MYSQL_ROOT_PASSWORD: root
          MYSQL_DATABASE: test_db
        options: >-
          --health-cmd="mysqladmin ping"
          --health-interval=10s
          --health-timeout=5s
          --health-retries=3
        ports:
          - 3306:3306

    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: 18
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run linter
      run: npm run lint
    
    - name: Run tests
      run: npm test
      env:
        DB_HOST: localhost
        DB_USER: root
        DB_PASSWORD: root
        DB_NAME: test_db

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Deploy to EC2
      uses: appleboy/ssh-action@master
      with:
        host: ${{ secrets.EC2_HOST }}
        username: ${{ secrets.EC2_USER }}
        key: ${{ secrets.EC2_SSH_KEY }}
        script: |
          cd order-management-api
          git pull origin main
          npm install
          npm run db:migrate
          pm2 restart order-api
```

---

## 📊 Monitoring & Maintenance

### Health Check Endpoint

```bash
curl http://localhost:5000/health
```

Response:
```json
{
  "message": "API is running",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 3600
}
```

### Database Backups

**Automated MySQL Backup:**
```bash
# Create backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mysqldump -u root -p$PASSWORD order_management > /backups/order_management_$DATE.sql
```

**Schedule with cron:**
```bash
# Backup daily at 2 AM
0 2 * * * /home/ubuntu/backup-db.sh
```

### Log Rotation

Configure logrotate for application logs:
```bash
/var/log/order-api/*.log {
    daily
    rotate 7
    compress
    delaycompress
    notifempty
    create 0640 ubuntu ubuntu
    sharedscripts
    postrotate
        systemctl reload order-api > /dev/null 2>&1 || true
    endscript
}
```

---

## 🐛 Troubleshooting

### Database Connection Issues

```bash
# Test MySQL connection
mysql -h localhost -u api_user -p order_management

# Check MySQL status
sudo systemctl status mysql

# View MySQL logs
sudo tail -f /var/log/mysql/error.log
```

### Port Already in Use

```bash
# Find process using port 5000
lsof -i :5000

# Kill process
kill -9 <PID>
```

### PM2 Process Management

```bash
# View all processes
pm2 list

# View logs
pm2 logs order-api

# Monitor
pm2 monit

# Restart
pm2 restart order-api

# Stop/Start
pm2 stop order-api
pm2 start order-api
```

### Nginx Issues

```bash
# Test configuration
sudo nginx -t

# View error log
sudo tail -f /var/log/nginx/error.log

# View access log
sudo tail -f /var/log/nginx/access.log

# Reload configuration
sudo systemctl reload nginx
```

---

## 📈 Scaling Strategies

### Horizontal Scaling
- Load balancer (AWS ALB, Nginx)
- Multiple API instances
- Shared database

### Vertical Scaling
- Upgrade server resources
- Increase database connection pool
- Optimize database queries

### Caching
- Redis for session storage
- Database query caching
- CDN for static content

### Database Optimization
- Read replicas
- Sharding
- Archive old data

---

**For more help, check README.md or create an issue in the repository.**
