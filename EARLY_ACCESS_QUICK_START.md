# 🎉 Early Access - Quick Start (Codespaces)

**Get NileLink running publicly in 15 minutes, zero cost.**

---

## ⏱️ Timeline

- **2 min:** Get Codespaces URL
- **3 min:** Setup Cloudflare redirects
- **5 min:** Configure environment
- **5 min:** Start apps
- **Total:** 15 minutes

---

## 🚀 Step-by-Step

### Step 1: Start Codespaces (2 min)

```bash
# Open VS Code Codespaces tab (you're already here!)

# Terminal 1 - Start infrastructure
docker-compose -f docker-compose.dev.yml --profile infra up -d

# Terminal 2 - Start all apps  
source .env.codespaces  # Load environment
pnpm install
pnpm dev
```

Wait for all apps to start. You should see:
```
✓ POS ready on http://localhost:3001
✓ Customer ready on http://localhost:3002
✓ Delivery ready on http://localhost:3003
...
```

### Step 2: Get Public URLs (1 min)

In VS Code, click the **Ports** tab.

You'll see your public URLs:
```
Port 3000 → https://xyz-123abc.github.dev:3000
Port 3001 → https://xyz-123abc.github.dev:3001
Port 4000 → https://xyz-123abc.github.dev:4000
```

**Note:** `xyz-123abc` is YOUR Codespace ID (changes each restart)

### Step 3: Setup Cloudflare (3 min)

Go to: https://dash.cloudflare.com → nilelink.app → Rules → Redirect Rules

Create 7 rules using the URLs above:

```
pos.nilelink.app        → https://xyz-123abc.github.dev:3001
customer.nilelink.app   → https://xyz-123abc.github.dev:3002
delivery.nilelink.app   → https://xyz-123abc.github.dev:3003
inventory.nilelink.app  → https://xyz-123abc.github.dev:3004
owner.nilelink.app      → https://xyz-123abc.github.dev:3005
supplier.nilelink.app   → https://xyz-123abc.github.dev:3006
api.nilelink.app        → https://xyz-123abc.github.dev:4000
```

**See:** [CLOUDFLARE_REDIRECTS.md](./CLOUDFLARE_REDIRECTS.md) for detailed steps

### Step 4: Test (1 min)

```bash
# Test in terminal
curl https://pos.nilelink.app

# Or open in browser
https://nilelink.app          # Landing page
https://pos.nilelink.app      # POS app
https://api.nilelink.app      # API endpoint
```

All should load with 🔒 HTTPS!

### Step 5: Share (remaining time)

```
You can now share with early access users:

🎯 Main Site:  https://nilelink.app
🛍️ POS:        https://pos.nilelink.app
👥 Customer:   https://customer.nilelink.app
🚚 Delivery:   https://delivery.nilelink.app
📦 Inventory:  https://inventory.nilelink.app
👔 Owner:      https://owner.nilelink.app
🤝 Supplier:   https://supplier.nilelink.app
🔌 API:        https://api.nilelink.app
```

---

## ✨ What You Now Have

✅ **Public demo** on real domain (nilelink.app)
✅ **HTTPS** via Cloudflare 🔒
✅ **All subdomains** working
✅ **Real API** accessible
✅ **Early access testing** ready
✅ **Zero cost** (free GitHub + free Cloudflare)

---

## ⚠️ Important Notes

1. **Codespaces URL changes on restart**
   - Every time you stop/restart, you get new URL
   - Need to update Cloudflare rules (2 min)
   - Automate with GitHub Actions (optional)

2. **Codespaces sleeps after 30 min inactivity**
   - Keep a tab open or use heartbeat
   - Restart if needed (re-do step 3)

3. **Free tier limits**
   - GitHub Codespaces: 60 hours/month (2 hrs/day)
   - Cloudflare: Unlimited (free tier)

4. **Data resets when Codespaces stops**
   - Database not persistent by default
   - Use Neon PostgreSQL for persistence (free)

---

## 🔄 When Things Change

### Codespaces URL changes (happens on restart)

```bash
# 1. Get new URL from VS Code Ports tab
# 2. Update all 7 Cloudflare rules
# 3. Wait 1 minute for DNS cache clear
# 4. Refresh browser
# Done!
```

### App won't load

```bash
# Check if Codespaces is still running
docker-compose ps

# Check if pnpm dev is still running
# (sometimes crashes - restart it)

# Check logs
docker-compose logs -f api-gateway
docker-compose logs -f postgres
```

---

## 📚 Full Guides

For detailed info:
- **[CODESPACES_DEPLOYMENT.md](./CODESPACES_DEPLOYMENT.md)** - Complete deployment guide
- **[CLOUDFLARE_REDIRECTS.md](./CLOUDFLARE_REDIRECTS.md)** - Redirect rules setup
- **[INDEX.md](./INDEX.md)** - Documentation index

---

## 🎯 Next Steps

1. **Get feedback** from early access users
2. **Record issues** and feature requests
3. **Plan upgrade** to real server (when budget available)
4. **Keep testing** and iterating

---

## 📈 Ready to Go Production?

When you have budget for a real server:

1. **Rent VPS:** $5-20/month (DigitalOcean, Linode)
2. **Update environment:** Just change `NEXT_PUBLIC_API_URL`
3. **Deploy:** Follow [PRODUCTION_SETUP.md](./PRODUCTION_SETUP.md)
4. **Update Cloudflare:** Point to server IP instead

**No code changes needed!** That's the beauty of this setup.

---

**Status:** ✅ Ready for Early Access

Start testing and gathering feedback! 🚀
