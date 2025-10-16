# Deployment Guide - Zabbix AI Troubleshooter

This guide will help you deploy the Zabbix AI Troubleshooter on your Ubuntu/Debian server where Zabbix is installed.

## 📋 Prerequisites

Your server should have:
- Ubuntu 20.04+ or Debian 11+
- Zabbix 6.0+ installed and running
- Internet access for installing packages
- Sudo/root access

## 🚀 Quick Installation

### Step 1: Install Node.js 20

```bash
# Update system
sudo apt update

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node --version  # Should show v20.x.x
npm --version   # Should show 10.x.x
```

### Step 2: Clone and Setup Application

```bash
# Navigate to your preferred directory
cd /opt

# Clone the repository (replace with your actual git URL)
sudo git clone <YOUR_GIT_URL> zabbix-ai-troubleshooter
cd zabbix-ai-troubleshooter

# Set proper permissions
sudo chown -R $USER:$USER .

# Install dependencies
npm install

# Build the application
npm run build
```

### Step 3: Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Edit the configuration
nano .env
```

Add your OpenAI API key:
```env
AI_INTEGRATIONS_OPENAI_API_KEY=sk-your-actual-openai-key-here
AI_INTEGRATIONS_OPENAI_BASE_URL=https://api.openai.com/v1
SESSION_SECRET=$(openssl rand -hex 32)
PORT=5000
NODE_ENV=production
```

### Step 4: Install PM2 Process Manager

```bash
# Install PM2 globally
sudo npm install -g pm2

# Start the application
pm2 start npm --name "zabbix-ai" -- start

# Make sure it runs on system startup
pm2 startup
pm2 save

# Check status
pm2 status
pm2 logs zabbix-ai
```

### Step 5: Configure Nginx Reverse Proxy (Optional but Recommended)

```bash
# Install Nginx if not already installed
sudo apt install nginx -y

# Create Nginx configuration
sudo nano /etc/nginx/sites-available/zabbix-ai
```

Add this configuration:

```nginx
server {
    listen 8080;
    server_name _;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable and restart Nginx:

```bash
# Enable the site
sudo ln -s /etc/nginx/sites-available/zabbix-ai /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx

# Make sure Nginx starts on boot
sudo systemctl enable nginx
```

## 🔧 Configuration Options

### Using Local Zabbix

If Zabbix is on the same server, use:
- API URL: `http://localhost/zabbix/api_jsonrpc.php` (or your Zabbix path)
- Use your Zabbix admin credentials

### Using Remote Zabbix

If Zabbix is on another server, use:
- API URL: `http://your-zabbix-server-ip/zabbix/api_jsonrpc.php`
- Make sure the port is accessible from your server

## 🔒 Firewall Configuration

```bash
# Allow port 8080 (Nginx proxy) or 5000 (direct access)
sudo ufw allow 8080/tcp
# Or if using direct access:
# sudo ufw allow 5000/tcp
```

## 📊 Accessing the Application

### Via Nginx (Port 8080)
```
http://your-server-ip:8080
```

### Direct Access (Port 5000)
```
http://your-server-ip:5000
```

### Local Access Only
```
http://localhost:5000
```

## 🔄 Common PM2 Commands

```bash
# View logs
pm2 logs zabbix-ai

# Restart application
pm2 restart zabbix-ai

# Stop application
pm2 stop zabbix-ai

# Delete from PM2
pm2 delete zabbix-ai

# Monitor resources
pm2 monit

# View detailed info
pm2 show zabbix-ai
```

## 🔧 Troubleshooting

### Issue: Application won't start

```bash
# Check logs
pm2 logs zabbix-ai --lines 50

# Check if port is in use
sudo netstat -tulpn | grep 5000

# Check Node.js version
node --version  # Must be 18+ or 20+
```

### Issue: Can't connect to Zabbix

1. Verify Zabbix is running: `sudo systemctl status zabbix-server`
2. Check Zabbix API URL is correct
3. Test API manually:
```bash
curl -X POST http://localhost/zabbix/api_jsonrpc.php \
  -H "Content-Type: application/json-rpc" \
  -d '{"jsonrpc":"2.0","method":"apiinfo.version","params":{},"id":1}'
```

### Issue: OpenAI API errors

1. Verify your API key is correct in `.env`
2. Check you have credits: https://platform.openai.com/usage
3. Test the key:
```bash
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer YOUR_API_KEY"
```

### Issue: Permission errors

```bash
# Fix ownership
sudo chown -R $USER:$USER /opt/zabbix-ai-troubleshooter

# Fix permissions
chmod -R 755 /opt/zabbix-ai-troubleshooter
```

## 🔄 Updating the Application

```bash
# Navigate to directory
cd /opt/zabbix-ai-troubleshooter

# Pull latest changes
git pull

# Install any new dependencies
npm install

# Rebuild
npm run build

# Restart with PM2
pm2 restart zabbix-ai
```

## 🧹 Uninstallation

```bash
# Stop and remove from PM2
pm2 delete zabbix-ai
pm2 save

# Remove Nginx config (if used)
sudo rm /etc/nginx/sites-enabled/zabbix-ai
sudo rm /etc/nginx/sites-available/zabbix-ai
sudo systemctl restart nginx

# Remove application directory
sudo rm -rf /opt/zabbix-ai-troubleshooter

# Remove firewall rule (if added)
sudo ufw delete allow 8080/tcp
```

## 📈 Performance Tips

1. **Increase Node.js memory** (for large Zabbix installations):
```bash
pm2 start npm --name "zabbix-ai" -- start --node-args="--max-old-space-size=2048"
```

2. **Enable caching** in production for faster responses

3. **Limit analysis scope** for very large Zabbix installations

## 🔐 Security Best Practices

1. **Use HTTPS** with SSL certificates (Let's Encrypt)
2. **Restrict access** using firewall rules
3. **Create dedicated Zabbix user** with minimal permissions
4. **Rotate OpenAI API keys** regularly
5. **Keep system updated**: `sudo apt update && sudo apt upgrade`

## ✅ Success Checklist

- [ ] Node.js 20+ installed
- [ ] Application cloned and built
- [ ] `.env` configured with OpenAI key
- [ ] PM2 running the application
- [ ] Nginx reverse proxy configured (optional)
- [ ] Firewall rules configured
- [ ] Successfully connected to Zabbix
- [ ] AI analysis working

## 📞 Getting Help

If you encounter issues:
1. Check PM2 logs: `pm2 logs zabbix-ai`
2. Check system logs: `journalctl -u nginx` (if using Nginx)
3. Review this deployment guide
4. Check the main README.md for application details

---

**Deployment completed successfully!** 🎉

Access your Zabbix AI Troubleshooter at `http://your-server-ip:8080`
