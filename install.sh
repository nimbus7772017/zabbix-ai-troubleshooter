#!/bin/bash

# Zabbix AI Troubleshooter - Quick Install Script
# For Ubuntu/Debian servers

set -e

echo "============================================"
echo "Zabbix AI Troubleshooter - Installation"
echo "============================================"
echo ""

# Check if running as root
if [ "$EUID" -eq 0 ]; then 
    echo "❌ Please do not run this script as root"
    echo "Run it as a regular user with sudo privileges"
    exit 1
fi

# Check OS
if [ -f /etc/os-release ]; then
    . /etc/os-release
    OS=$ID
    if [ "$OS" != "ubuntu" ] && [ "$OS" != "debian" ]; then
        echo "⚠️  Warning: This script is designed for Ubuntu/Debian"
        echo "Your OS: $PRETTY_NAME"
        read -p "Continue anyway? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 1
        fi
    fi
fi

# Update system
echo "📦 Updating system packages..."
sudo apt update

# Install Node.js 20 if not present
if ! command -v node &> /dev/null; then
    echo "📥 Installing Node.js 20..."
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt-get install -y nodejs
else
    NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        echo "⚠️  Node.js version $NODE_VERSION detected. Version 18+ required."
        echo "📥 Installing Node.js 20..."
        curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
        sudo apt-get install -y nodejs
    else
        echo "✅ Node.js $(node -v) already installed"
    fi
fi

# Install dependencies
echo "📦 Installing application dependencies..."
npm install

# Build application
echo "🔨 Building application..."
npm run build

# Setup environment
if [ ! -f .env ]; then
    echo ""
    echo "⚙️  Setting up environment configuration..."
    cp .env.example .env
    
    echo ""
    echo "🔑 You need an OpenAI API key to use this application."
    echo "Get one from: https://platform.openai.com/api-keys"
    echo ""
    read -p "Enter your OpenAI API key (or press Enter to configure later): " OPENAI_KEY
    
    if [ ! -z "$OPENAI_KEY" ]; then
        sed -i "s/your-openai-api-key-here/$OPENAI_KEY/" .env
        echo "✅ OpenAI API key configured"
    else
        echo "⚠️  Remember to edit .env and add your OpenAI API key before running"
    fi
    
    # Generate random session secret
    SESSION_SECRET=$(openssl rand -hex 32)
    sed -i "s/change-this-to-a-random-secret-key/$SESSION_SECRET/" .env
    echo "✅ Session secret generated"
else
    echo "✅ .env already exists, skipping..."
fi

# Install PM2 if requested
echo ""
read -p "Install PM2 process manager for production deployment? (Y/n): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Nn]$ ]]; then
    if ! command -v pm2 &> /dev/null; then
        echo "📥 Installing PM2..."
        sudo npm install -g pm2
        echo "✅ PM2 installed"
    else
        echo "✅ PM2 already installed"
    fi
    
    # Start with PM2
    echo "🚀 Starting application with PM2..."
    pm2 delete zabbix-ai 2>/dev/null || true
    pm2 start npm --name "zabbix-ai" -- start
    pm2 save
    
    # Setup startup script
    echo ""
    echo "Setting up PM2 to start on system boot..."
    pm2 startup | tail -n 1 | sudo bash
    
    echo ""
    echo "✅ Application is running with PM2"
    echo "   View logs: pm2 logs zabbix-ai"
    echo "   Stop app:  pm2 stop zabbix-ai"
    echo "   Restart:   pm2 restart zabbix-ai"
else
    echo ""
    echo "To start manually:"
    echo "  Development: npm run dev"
    echo "  Production:  npm start"
fi

# Install Nginx if requested
echo ""
read -p "Configure Nginx reverse proxy on port 8080? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    if ! command -v nginx &> /dev/null; then
        echo "📥 Installing Nginx..."
        sudo apt install -y nginx
    fi
    
    echo "📝 Creating Nginx configuration..."
    sudo tee /etc/nginx/sites-available/zabbix-ai > /dev/null <<EOF
server {
    listen 8080;
    server_name _;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF
    
    sudo ln -sf /etc/nginx/sites-available/zabbix-ai /etc/nginx/sites-enabled/
    sudo nginx -t
    sudo systemctl restart nginx
    sudo systemctl enable nginx
    
    # Configure firewall if UFW is active
    if sudo ufw status | grep -q "Status: active"; then
        echo "🔒 Configuring firewall..."
        sudo ufw allow 8080/tcp
    fi
    
    echo "✅ Nginx configured on port 8080"
fi

# Get server IP
SERVER_IP=$(hostname -I | awk '{print $1}')

echo ""
echo "============================================"
echo "✅ Installation Complete!"
echo "============================================"
echo ""
echo "📍 Access your application at:"
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "   http://$SERVER_IP:8080"
    echo "   http://localhost:8080 (local)"
else
    echo "   http://$SERVER_IP:5000"
    echo "   http://localhost:5000 (local)"
fi
echo ""
echo "🔧 Next steps:"
if [ -z "$OPENAI_KEY" ]; then
    echo "   1. Edit .env and add your OpenAI API key"
    echo "   2. Restart the application: pm2 restart zabbix-ai"
fi
echo "   • Connect to your Zabbix server"
echo "   • Run AI analysis on your configuration"
echo ""
echo "📚 Documentation:"
echo "   • README.md - Application overview"
echo "   • DEPLOYMENT.md - Detailed deployment guide"
echo ""
echo "🎉 Happy troubleshooting!"
echo ""
