# NileLink - Codespaces Deployment (Zero Budget, Public Access)

**Status: Early Access via GitHub Codespaces + Cloudflare**

This guide shows how to run NileLink publicly using:
- 🔷 **GitHub Codespaces** as the backend runtime (free tier: 60 hours/month)
- 🔗 **Cloudflare** for domain routing (free tier fully sufficient)
- 🌐 **GitHub Pages** for the landing page (completely free)

---

## 🎯 Architecture Overview

```
User visits: nilelink.app
    ↓
GitHub Pages (Static landing page)

User visits: pos.nilelink.app
    ↓
Cloudflare Redirect Rule
    ↓
https://your-codespace.github.dev/pos

Codespaces Container (Running Next.js apps)
    ├─ POS (port 3001)
    ├─ Customer (port 3002)
    ├─ Delivery (port 3003)
    ├─ Inventory (port 3004)
    ├─ Owner (port 3005)
    ├─ Supplier (port 3006)
    └─ API Gateway (port 4000)

All with HTTPS 🔒 (Cloudflare + GitHub)
```

---

## 🚀 Setup Steps (15 minutes)

### Step 1: Get Codespaces Public URL

**In VS Code (Codespaces):**

1. Open Terminal
2. Run your app:
```bash
# Start all services
pnpm dev
# or
docker-compose -f docker-compose.dev.yml --profile infra --profile services up
```

3. Find the Public URL:
   - Look for the Ports tab in VS Code
   - Right-click on your port (3000, 4000, etc.)
   - Select "Open in Browser" or copy the public URL
   - Example: `https://xyz-123.github.dev`

4. Note down all running ports and their URLs:
   - Landing: https://xyz-123.github.dev:3000
   - API: https://xyz-123.github.dev:4000
   - POS: https://xyz-123.github.dev:3001
   - etc.

**Keep this page open!** You'll need these URLs for Cloudflare.

---

### Step 2: Setup GitHub Pages Landing Page

**Deploy your landing page to GitHub Pages:**

```bash
# The landing page is already in apps/landing/
# We'll deploy as static HTML instead

# 1. Create gh-pages branch
git checkout --orphan gh-pages
git rm -rf .

# 2. Create static landing page
mkdir -p docs
cat > docs/index.html << 'EOF'
<!DOCTYPE html>
<html>
<head>
    <title>NileLink - Enterprise POS & Delivery Ecosystem</title>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .container { max-width: 1200px; margin: 0 auto; padding: 40px 20px; }
        h1 { color: white; font-size: 48px; margin-bottom: 20px; }
        .subtitle { color: rgba(255,255,255,0.9); font-size: 20px; margin-bottom: 40px; }
        .apps-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin: 40px 0;
        }
        .app-card {
            background: white;
            padding: 30px;
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            text-decoration: none;
            color: inherit;
            transition: transform 0.3s, box-shadow 0.3s;
        }
        .app-card:hover { transform: translateY(-5px); box-shadow: 0 20px 40px rgba(0,0,0,0.3); }
        .app-card h3 { color: #667eea; margin-bottom: 10px; }
        .app-card p { color: #666; font-size: 14px; margin-bottom: 15px; }
        .app-card a { 
            display: inline-block;
            background: #667eea;
            color: white;
            padding: 10px 20px;
            border-radius: 6px;
            text-decoration: none;
            transition: background 0.3s;
        }
        .app-card a:hover { background: #764ba2; }
        .status { margin-top: 20px; padding: 20px; background: rgba(255,255,255,0.1); border-radius: 8px; color: white; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🎯 NileLink Enterprise Platform</h1>
        <p class="subtitle">Professional POS, Delivery & Merchant Management System</p>
        
        <div class="apps-grid">
            <div class="app-card">
                <h3>🛍️ POS System</h3>
                <p>Modern point of sale for retail operations</p>
                <a href="https://pos.nilelink.app">Open POS →</a>
            </div>
            
            <div class="app-card">
                <h3>👥 Customer Portal</h3>
                <p>Customer management and profile system</p>
                <a href="https://customer.nilelink.app">Open Portal →</a>
            </div>
            
            <div class="app-card">
                <h3>🚚 Delivery Management</h3>
                <p>Order delivery tracking and routing</p>
                <a href="https://delivery.nilelink.app">Open Delivery →</a>
            </div>
            
            <div class="app-card">
                <h3>📦 Inventory System</h3>
                <p>Stock management and warehouse ops</p>
                <a href="https://inventory.nilelink.app">Open Inventory →</a>
            </div>
            
            <div class="app-card">
                <h3>👔 Owner Dashboard</h3>
                <p>Business owner super app</p>
                <a href="https://owner.nilelink.app">Open Dashboard →</a>
            </div>
            
            <div class="app-card">
                <h3>🤝 Supplier Portal</h3>
                <p>Supplier & procurement management</p>
                <a href="https://supplier.nilelink.app">Open Supplier →</a>
            </div>
        </div>
        
        <div class="status">
            <strong>ℹ️ Early Access Testing</strong><br>
            This is an early access deployment for testing. All data is temporary. 
            <br><br>
            <strong>API Endpoint:</strong> <a href="https://api.nilelink.app" style="color: white; text-decoration: underline;">api.nilelink.app</a>
        </div>
    </div>
</body>
</html>
EOF

# 3. Commit and push
git add docs/index.html
git commit -m "Add static landing page for GitHub Pages"
git push origin gh-pages

# 4. Go to GitHub Settings → Pages → Deploy from branch (gh-pages)
```

---

### Step 3: Configure Cloudflare Redirect Rules

**Login to Cloudflare (dash.cloudflare.com):**

1. **Select your domain:** nilelink.app
2. **Go to:** Rules → Redirect Rules
3. **Create 7 redirect rules:**

| Subdomain | Redirect To |
|-----------|------------|
| `pos.nilelink.app` | `https://xyz-123.github.dev:3001` |
| `customer.nilelink.app` | `https://xyz-123.github.dev:3002` |
| `delivery.nilelink.app` | `https://xyz-123.github.dev:3003` |
| `inventory.nilelink.app` | `https://xyz-123.github.dev:3004` |
| `owner.nilelink.app` | `https://xyz-123.github.dev:3005` |
| `supplier.nilelink.app` | `https://xyz-123.github.dev:3006` |
| `api.nilelink.app` | `https://xyz-123.github.dev:4000` |

**For each rule:**
- Hostname equals: `pos.nilelink.app` (or respective subdomain)
- Redirect to: `https://xyz-123.github.dev:3001` (or respective port)
- Preserve query string: ON
- Status code: 301 (Permanent Redirect)

---

### Step 4: Configure Environment Variables

**Create `.env.codespaces`:**

```bash
# API Configuration
NEXT_PUBLIC_API_URL=https://api.nilelink.app
API_GATEWAY_URL=https://api.nilelink.app

# Database (local for dev)
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=nilelink

# Redis
REDIS_PASSWORD=redis

# Secrets (for dev - use safe values)
JWT_SECRET=dev-secret-12345678901234567890
ENCRYPTION_KEY=dev-key-123456789012345678901234

# Development
NODE_ENV=development
LOG_LEVEL=debug

# CORS (allow api.nilelink.app)
CORS_ORIGIN=https://nilelink.app

# Tell apps we're on Codespaces
DEPLOYMENT_ENV=codespaces
```

**In your Codespaces terminal:**
```bash
cp .env.codespaces .env
source .env
```

---

### Step 5: Start Services in Codespaces

**Terminal 1 - Infrastructure:**
```bash
docker-compose -f docker-compose.dev.yml --profile infra up -d
```

**Terminal 2 - All Apps:**
```bash
# Load environment
source .env

# Start all apps
pnpm dev
```

**Wait for all to start, then test:**
- https://nilelink.app (GitHub Pages landing)
- https://pos.nilelink.app (redirects to Codespaces)
- https://api.nilelink.app (redirects to Codespaces)
- etc.

All should load with 🔒 HTTPS!

---

## 🔄 How to Update When Codespaces URL Changes

Every time you restart Codespaces, the URL might change:
```
Old: xyz-123.github.dev
New: abc-456.github.dev
```

**Quick Update:**
1. Get new Codespaces URL from Ports tab
2. Update all 7 rules in Cloudflare
3. Refresh your browser

**Automate (Optional):**
Create a GitHub Action to update Cloudflare via API:
```yaml
# .github/workflows/update-codespaces-url.yml
name: Update Codespaces URL in Cloudflare
on:
  workflow_dispatch:
jobs:
  update:
    runs-on: ubuntu-latest
    steps:
      - name: Update Cloudflare Redirects
        run: |
          # Get Codespaces URL from GitHub API
          CODESPACE_URL=$(curl -s "https://api.github.com/users/${{ github.actor }}/codespaces" \
            -H "Authorization: Bearer ${{ secrets.GITHUB_TOKEN }}" | jq -r '.[0].web_url')
          
          # Update Cloudflare redirect rules via API
          # (requires CLOUDFLARE_API_TOKEN secret)
          echo "Codespaces URL: $CODESPACE_URL"
```

---

## 🌐 Testing Public Access

### Test from anywhere:

```bash
# Test landing page
curl https://nilelink.app

# Test POS redirect
curl -I https://pos.nilelink.app

# Test API
curl https://api.nilelink.app/health

# Test with browser
https://nilelink.app → Should show all app links
https://pos.nilelink.app → Should load POS app
```

### Share with early access users:

```
Main Site:      https://nilelink.app
POS:            https://pos.nilelink.app
Customer:       https://customer.nilelink.app
Delivery:       https://delivery.nilelink.app
Inventory:      https://inventory.nilelink.app
Owner:          https://owner.nilelink.app
Supplier:       https://supplier.nilelink.app
API:            https://api.nilelink.app
```

---

## ⚠️ Important Notes

### Free Tier Limits

**GitHub Codespaces (Free):**
- 60 hours/month = 2 hours/day average
- Use for: Testing, demos, development
- Restart frequently to refresh URL

**Cloudflare (Free):**
- Unlimited redirect rules ✅
- Unlimited bandwidth ✅
- HTTP/HTTPS proxying ✅

### Known Limitations

1. **Codespaces goes to sleep** after 30 min inactivity → App offline
   - Solution: Keep a tab open or use heartbeat script
   
2. **URL changes per restart** → Need to update redirects
   - Solution: Set 5-min rule update reminder

3. **Early access only** → Not for production
   - Solution: This is meant for testing before real server

### Data Persistence

- **Database:** PostgreSQL in Codespaces (lost on shutdown)
- **Solution:** Use GitHub Codespaces pre-build to retain DB state
- **Better:** Move to cloud DB (Firebase, Neon, etc.) for persistence

---

## 📈 Upgrade Path to Real Server

When ready to go production:

1. **Rent VPS:**
   - $5-20/month (DigitalOcean, Linode, AWS)
   - Ubuntu 22.04+

2. **Copy environment:**
   ```bash
   # Change NEXT_PUBLIC_API_URL (now points to your server)
   # Change API_GATEWAY_URL
   # Update Cloudflare redirects to your server IP
   # That's it! Code needs no changes!
   ```

3. **Deploy on server:**
   - Follow original PRODUCTION_SETUP.md
   - All your apps work unchanged
   - Same Cloudflare domain setup

---

## 📋 Quick Checklist

- [ ] Codespaces running with all apps started
- [ ] GitHub Pages landing page deployed
- [ ] All 7 Cloudflare redirect rules created
- [ ] .env.codespaces configured
- [ ] Test nilelink.app → Shows landing
- [ ] Test pos.nilelink.app → Shows POS
- [ ] Test api.nilelink.app → Shows API
- [ ] Share URLs with early access users
- [ ] Get feedback on features/UX
- [ ] Plan upgrade to real server

---

## 🎯 Early Access Plan

**Week 1-2: Testing Phase**
- Deploy to Codespaces
- Invite early access users
- Gather feature feedback
- Identify bugs

**Week 3-4: Polish Phase**
- Fix bugs found
- Optimize UI/UX
- Prepare for real deployment
- Calculate server costs

**Week 5+: Production Phase**
- Rent VPS
- Deploy with real server setup
- Migrate users
- Scale as needed

---

## 💡 Pro Tips

1. **Keep Codespaces awake:**
   ```bash
   # Open landing page in browser
   # Set it to auto-refresh every 5 min
   # Prevents sleep timeout
   ```

2. **Monitor free hours:**
   - Check GitHub Settings → Codespaces
   - Budget ~40 hours for this month
   - Extend if needed ($0.17/hour)

3. **Use Gitpod as fallback:**
   - If out of Codespaces hours
   - 50 hours free/month
   - Same setup works

4. **Persist database:**
   - Use Neon (free PostgreSQL)
   - Connect from Codespaces
   - Data stays across restarts

---

## 🚀 Go Live!

You now have:
✅ Public landing page (GitHub Pages)
✅ Public subdomains (Cloudflare Redirects)
✅ Live demo URL for early access users
✅ Zero cost setup
✅ Easy path to real server

**Share this link with early access users:**
```
🎯 NileLink - Public Demo
https://nilelink.app

Early access testing in progress.
All apps at: https://nilelink.app
```

---

**Status: Ready for Early Access Testing** 🚀

Next steps:
1. Customize landing page (brands, colors)
2. Invite early access users
3. Gather feedback
4. Plan production upgrade

Good luck! 🎉
