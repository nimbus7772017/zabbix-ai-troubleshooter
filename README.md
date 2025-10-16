# Zabbix AI Troubleshooter

An AI-powered web application that automatically analyzes Zabbix monitoring installations to identify configuration issues, setup problems, and best practice violations. The system connects to Zabbix servers via their JSON-RPC API, retrieves system data, and uses OpenAI's GPT-4 to provide intelligent diagnostics with step-by-step fix suggestions.

![Zabbix AI Troubleshooter](https://img.shields.io/badge/Zabbix-Compatible-red) ![AI Powered](https://img.shields.io/badge/AI-GPT--4-blue) ![License](https://img.shields.io/badge/license-MIT-green)

## 🚀 Features

- **🔍 Automated Configuration Analysis** - Scans your Zabbix setup for common issues and misconfigurations
- **🤖 AI-Powered Diagnostics** - Uses OpenAI GPT-4 to provide intelligent analysis and fix suggestions
- **📊 Comprehensive Scanning** - Analyzes hosts, items, triggers, templates, and active problems
- **💡 Step-by-Step Solutions** - Get detailed fix instructions with confidence scores
- **🎨 Modern UI** - Beautiful dark/light theme with responsive design
- **🔒 Read-Only & Safe** - Never modifies your Zabbix configuration (read-only API calls)
- **🧪 Built-in Mock Server** - Test without a real Zabbix installation

## 📋 Prerequisites

- **Node.js** 18+ or 20+ installed
- **npm** or **yarn** package manager
- **OpenAI API Key** (for AI analysis)
- **Zabbix Server** 6.0+ (or use the built-in mock server)

## 🛠️ Installation

### Option 1: Clone from Replit (Recommended)

```bash
# Clone this repository
git clone <your-replit-git-url>
cd zabbix-ai-troubleshooter

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env and add your OpenAI API key
```

### Option 2: Manual Setup

```bash
# Clone the repository
git clone <repository-url>
cd zabbix-ai-troubleshooter

# Install dependencies
npm install
```

## ⚙️ Configuration

Create a `.env` file in the root directory:

```env
# OpenAI API Configuration
AI_INTEGRATIONS_OPENAI_API_KEY=your-openai-api-key-here
AI_INTEGRATIONS_OPENAI_BASE_URL=https://api.openai.com/v1

# Optional: Session Secret (auto-generated if not provided)
SESSION_SECRET=your-random-secret-key

# Server Port (default: 5000)
PORT=5000
```

### Getting an OpenAI API Key

1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Sign up or log in
3. Navigate to API Keys
4. Create a new API key
5. Copy and paste it into your `.env` file

## 🚀 Running the Application

### Development Mode

```bash
npm run dev
```

The application will be available at `http://localhost:5000`

### Production Mode

```bash
# Build the application
npm run build

# Start the production server
npm start
```

## 🔧 Usage

### Using with Real Zabbix Server

1. Open the application in your browser
2. Enter your Zabbix API URL (e.g., `http://your-zabbix-server/api_jsonrpc.php`)
3. Enter your Zabbix username and password
4. Click "Connect & Analyze"
5. Review the AI-generated analysis and recommendations

### Using Mock Server (Testing)

Perfect for testing without a real Zabbix installation:

1. Use API URL: `http://localhost:5000/mock-zabbix/api_jsonrpc.php`
2. Username: Any (e.g., "Admin")
3. Password: Any (e.g., "zabbix")
4. Click "Connect & Analyze"

The mock server includes realistic test data with:
- 3 hosts (web-server-01, db-server-01, app-server-01)
- Active problems (MySQL service down)
- Various triggers and monitoring items
- Configuration issues for the AI to analyze

## 🔒 Security & Safety

**This application is completely safe for production use:**

✅ **Read-Only Operations** - Only retrieves data, never modifies Zabbix configuration
✅ **Temporary Credentials** - Connection details stored in memory only
✅ **Standard API Calls** - Uses official Zabbix JSON-RPC methods
✅ **No Direct Access** - Doesn't access Zabbix files or database directly

### API Methods Used (All Read-Only):
- `apiinfo.version` - Get API version
- `user.login` - Authenticate
- `host.get` - Retrieve hosts
- `item.get` - Retrieve monitoring items
- `trigger.get` - Retrieve triggers
- `template.get` - Retrieve templates
- `problem.get` - Retrieve current problems

## 📁 Project Structure

```
zabbix-ai-troubleshooter/
├── client/              # React frontend
│   ├── src/
│   │   ├── components/  # UI components
│   │   ├── pages/       # Page components
│   │   ├── lib/         # Utilities
│   │   └── hooks/       # Custom hooks
├── server/              # Express backend
│   ├── routes.ts        # API routes
│   ├── zabbix-client.ts # Zabbix API client
│   ├── ai-analyzer.ts   # OpenAI integration
│   └── storage.ts       # Data storage
├── shared/              # Shared types & schemas
│   └── schema.ts        # Zod schemas
├── package.json
└── README.md
```

## 🐳 Docker Deployment (Optional)

Create a `Dockerfile`:

```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

EXPOSE 5000

CMD ["npm", "start"]
```

Build and run:

```bash
docker build -t zabbix-ai-troubleshooter .
docker run -p 5000:5000 -e AI_INTEGRATIONS_OPENAI_API_KEY=your-key zabbix-ai-troubleshooter
```

## 🌐 Deployment on Your Zabbix Server

### Ubuntu/Debian Server

```bash
# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone and setup
git clone <repository-url>
cd zabbix-ai-troubleshooter
npm install
npm run build

# Create .env file
nano .env
# Add your OpenAI API key

# Run with PM2 (process manager)
sudo npm install -g pm2
pm2 start npm --name "zabbix-ai" -- start
pm2 save
pm2 startup
```

### Access via Nginx Reverse Proxy

```nginx
server {
    listen 80;
    server_name troubleshooter.yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 🧪 Testing

The application includes comprehensive end-to-end tests using Playwright.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## 📄 License

MIT License - feel free to use this in your own projects!

## 🙏 Acknowledgments

- Built with React, TypeScript, and Express
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- AI powered by OpenAI GPT-4
- Designed for Zabbix 6.0+ compatibility

## 📞 Support

For issues or questions:
1. Check the [Issues](https://github.com/yourusername/zabbix-ai-troubleshooter/issues) page
2. Review the documentation above
3. Open a new issue with details

---

**Made with ❤️ for the Zabbix community**
