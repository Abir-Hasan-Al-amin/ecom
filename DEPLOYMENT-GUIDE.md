# FOXYBD - Production Deployment Guide

## Hosting Options

### Option 1: VPS/Cloud Server (Recommended)
**Best for**: Full control and scalability
- DigitalOcean Droplet ($12/month)
- AWS EC2 instance
- Google Cloud Compute Engine
- Vultr VPS

### Option 2: Platform as a Service
**Best for**: Easy deployment and management
- Heroku (with PostgreSQL add-on)
- Railway
- Render
- Vercel (frontend) + Railway (backend)

### Option 3: Shared Hosting
**Best for**: Budget-friendly option
- cPanel hosting with Node.js support
- Hostinger
- Namecheap

## Step-by-Step Deployment

### 1. Prepare Your Server
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib

# Install PM2 (Process Manager)
sudo npm install -g pm2
```

### 2. Database Setup
```bash
# Switch to postgres user
sudo -u postgres psql

# Create database and user
CREATE DATABASE foxybd;
CREATE USER foxybd_user WITH ENCRYPTED PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE foxybd TO foxybd_user;
\q
```

### 3. Upload Project Files
```bash
# Clone or upload your project
git clone <your-repository-url>
cd foxybd

# Install dependencies
npm install

# Build the project
npm run build
```

### 4. Environment Configuration
Create production `.env` file:
```env
NODE_ENV=production
DATABASE_URL=postgresql://foxybd_user:your_secure_password@localhost:5432/foxybd
SESSION_SECRET=your-very-secure-session-secret-key-here
PORT=5000
```

### 5. Database Migration
```bash
npm run db:push
```

### 6. Start with PM2
```bash
# Start the application
pm2 start npm --name "foxybd" -- start

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
```

## SSL Certificate Setup (Let's Encrypt)
```bash
# Install Certbot
sudo apt install snapd
sudo snap install --classic certbot

# Get SSL certificate
sudo certbot --nginx -d yourdomain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

## Nginx Configuration
```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Quick Deploy Commands
```bash
# Stop application
pm2 stop foxybd

# Pull latest changes
git pull origin main

# Install new dependencies
npm install

# Build project
npm run build

# Restart application
pm2 restart foxybd

# Check status
pm2 status
```

## Monitoring & Maintenance
```bash
# View logs
pm2 logs foxybd

# Monitor performance
pm2 monit

# Backup database
pg_dump -U foxybd_user foxybd > backup_$(date +%Y%m%d).sql

# Restore database
psql -U foxybd_user foxybd < backup_file.sql
```

## Security Checklist
- [x] Use strong database passwords
- [x] Configure firewall (UFW)
- [x] Install SSL certificate
- [x] Regular security updates
- [x] Database backups
- [x] Monitor application logs
- [x] Use environment variables for secrets

## Performance Optimization
- Enable Gzip compression in Nginx
- Use CDN for static assets
- Implement database indexing
- Monitor server resources
- Set up log rotation

---
**Production Ready**: Your FOXYBD e-commerce platform is now ready for client deployment!