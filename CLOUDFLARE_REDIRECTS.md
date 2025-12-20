# Cloudflare Redirect Rules Setup

**Quick Reference for Setting Up Subdomain Redirects**

---

## 🔗 What You Need

1. Cloudflare account (free tier is fine)
2. Your domain (nilelink.app) should point to Cloudflare
3. Your Codespaces public URL (from VS Code Ports tab)

---

## 📝 Codespaces URL Example

In VS Code, when you run `pnpm dev`, you get a Ports panel showing:
```
http://localhost:3000  →  https://xyz-123abc.github.dev:3000
http://localhost:4000  →  https://xyz-123abc.github.dev:4000
```

The public part is: **`xyz-123abc.github.dev`**

---

## ⚙️ Setup Steps (5 minutes)

### 1. Go to Cloudflare Dashboard
```
https://dash.cloudflare.com → Select nilelink.app domain
```

### 2. Navigate to Rules
```
Left sidebar → Rules → Redirect Rules
```

### 3. Create 7 Redirect Rules

**For EACH subdomain below, create a new rule:**

#### Rule 1: POS
```
If:   Hostname equals pos.nilelink.app
Then: Redirect to https://xyz-123abc.github.dev:3001 (preserve query string)
Status: 301 (Permanent Redirect)
```

#### Rule 2: Customer
```
If:   Hostname equals customer.nilelink.app
Then: Redirect to https://xyz-123abc.github.dev:3002 (preserve query string)
Status: 301
```

#### Rule 3: Delivery
```
If:   Hostname equals delivery.nilelink.app
Then: Redirect to https://xyz-123abc.github.dev:3003 (preserve query string)
Status: 301
```

#### Rule 4: Inventory
```
If:   Hostname equals inventory.nilelink.app
Then: Redirect to https://xyz-123abc.github.dev:3004 (preserve query string)
Status: 301
```

#### Rule 5: Owner
```
If:   Hostname equals owner.nilelink.app
Then: Redirect to https://xyz-123abc.github.dev:3005 (preserve query string)
Status: 301
```

#### Rule 6: Supplier
```
If:   Hostname equals supplier.nilelink.app
Then: Redirect to https://xyz-123abc.github.dev:3006 (preserve query string)
Status: 301
```

#### Rule 7: API
```
If:   Hostname equals api.nilelink.app
Then: Redirect to https://xyz-123abc.github.dev:4000 (preserve query string)
Status: 301
```

### 4. For Landing Page (nilelink.app)

**Option A: Use GitHub Pages**
```
If:   Hostname equals nilelink.app (root only)
Then: Redirect to https://username.github.io/nilelink/
Status: 301
```

**Option B: Use Cloudflare Pages**
- Deploy `public/index.html` to Cloudflare Pages
- Point nilelink.app DNS to Cloudflare Pages
- No redirect rule needed

---

## ✅ Testing Your Setup

After creating the rules, test each one:

```bash
# Test landing
curl -I https://nilelink.app

# Test redirects
curl -I https://pos.nilelink.app
curl -I https://api.nilelink.app
curl -I https://customer.nilelink.app

# Should all return 301 (redirect) then load the app
```

Or test in browser:
- https://nilelink.app → Shows landing page
- https://pos.nilelink.app → Redirects to Codespaces POS
- https://api.nilelink.app → Redirects to Codespaces API

---

## 🔄 When Codespaces URL Changes

Every restart might give you a new Codespaces URL:
```
Old: xyz-123abc.github.dev
New: abc-456def.github.dev
```

**Quick fix (2 minutes):**
1. Get new URL from VS Code Ports tab
2. Edit all 7 redirect rules in Cloudflare
3. Refresh browser
4. Done!

---

## 🤖 Automate URL Updates (Optional)

Create a Cloudflare API automation to update rules automatically:

```bash
# Install Wrangler (Cloudflare CLI)
npm install -g wrangler

# Create wrangler.toml in project root
cat > wrangler.toml << 'EOF'
name = "nilelink-redirects"
main = "index.js"
type = "javascript"

[env.production]
vars = {
  CODESPACE_URL = "xyz-123abc.github.dev"
}
EOF

# Create index.js
cat > index.js << 'EOF'
export default {
  async fetch(request) {
    const codespaceUrl = "https://" + request.env.CODESPACE_URL;
    const hostname = new URL(request.url).hostname;
    
    const redirectMap = {
      "pos.nilelink.app": ":3001",
      "customer.nilelink.app": ":3002",
      "delivery.nilelink.app": ":3003",
      "inventory.nilelink.app": ":3004",
      "owner.nilelink.app": ":3005",
      "supplier.nilelink.app": ":3006",
      "api.nilelink.app": ":4000"
    };
    
    if (redirectMap[hostname]) {
      return Response.redirect(
        codespaceUrl + redirectMap[hostname],
        301
      );
    }
    
    return new Response("Not found", { status: 404 });
  }
};
EOF

# Deploy
wrangler publish --env production
```

Then point all subdomains to your Cloudflare Worker instead of manual rules.

---

## 🎯 Domain Configuration in Cloudflare

Make sure your DNS is configured:

**DNS Records:**
```
Type    Name        Value                    Proxy
───────────────────────────────────────────────────
CNAME   nilelink    username.github.io      Proxied (orange)
```

Or if using Cloudflare Pages:
```
Type    Name        Value           Proxy
────────────────────────────────────────
CNAME   nilelink    pages.cloudflare.io   Proxied
```

All subdomains don't need DNS records - they're handled by redirect rules!

---

## 🔐 SSL/TLS Settings

Make sure SSL/TLS is enabled in Cloudflare:

1. Go to SSL/TLS tab
2. Encryption level: "Full (Strict)" or "Full"
3. Auto HTTPS Rewrites: ON
4. Always Use HTTPS: ON

---

## 📊 Monitoring Redirects

Check if your rules are working:

```bash
# Cloudflare Dashboard → Analytics → Traffic
# You should see requests hitting your redirect rules
```

---

## ⚠️ Common Issues

| Problem | Solution |
|---------|----------|
| HTTPS warning | Ensure Codespaces URL is HTTPS (it is by default) |
| 404 errors | Check redirect URL spelling and port number |
| Slow redirects | Cloudflare caches redirects - wait 5 min for changes |
| Loops | Make sure source ≠ target (pos.nilelink.app ≠ nilelink.app) |

---

## 🚀 You're Ready!

Once all 7 rules are created and tested, you can:

✅ Share `https://nilelink.app` with early access users
✅ All subdomains work: `https://pos.nilelink.app`, etc.
✅ Everything routes through Cloudflare + Codespaces
✅ Zero cost deployment

---

**Next Step:** Follow [CODESPACES_DEPLOYMENT.md](./CODESPACES_DEPLOYMENT.md) to start your apps
