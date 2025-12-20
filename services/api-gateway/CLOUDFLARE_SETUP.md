# Cloudflare DDoS Protection Setup

This guide explains how to configure Cloudflare for enhanced DDoS protection and rate limiting.

## Prerequisites

- Cloudflare account
- Domain configured in Cloudflare
- API Gateway deployed

## Setup Steps

### 1. Enable Cloudflare Proxy

1. Log in to Cloudflare Dashboard
2. Select your domain
3. Go to DNS settings
4. Enable proxy (orange cloud) for your API Gateway subdomain
   - e.g., `api.yourdomain.com`

### 2. Configure WAF (Web Application Firewall)

Navigate to **Security** → **WAF**

#### Managed Rules

Enable these rulesets:

- ✅ Cloudflare Managed Ruleset
- ✅ Cloudflare OWASP Core Ruleset
- ✅ Cloudflare Exposed Credentials Check

#### Custom Rules

Add custom rules for API protection:

**Rule 1: Block Known Bad Bots**

```
(http.user_agent contains "bot" and not cf.client.bot) or
(http.user_agent contains "crawler") or
(http.user_agent contains "scraper")
→ Action: Block
```

**Rule 2: Require Valid User-Agent**

```
(http.user_agent eq "") or
(len(http.user_agent) < 10)
→ Action: Challenge (Managed Challenge)
```

**Rule 3: Rate Limit by IP**

```
(rate(10s) > 100)
→ Action: Block (60 seconds)
```

### 3. Configure Rate Limiting

Navigate to **Security** → **Rate Limiting Rules**

#### Rule 1: Global API Rate Limit

- **Name**: Global API Rate Limit
- **Expression**: `(http.request.uri.path contains "/api/")`
- **Characteristics**: IP Address
- **Period**: 10 seconds
- **Requests**: 100
- **Action**: Block for 60 seconds

#### Rule 2: Authentication Rate Limit

- **Name**: Auth Endpoint Rate Limit
- **Expression**: `(http.request.uri.path contains "/api/v1/auth/login") or (http.request.uri.path contains "/api/v1/auth/register")`
- **Characteristics**: IP Address
- **Period**: 60 seconds
- **Requests**: 5
- **Action**: Block for 300 seconds

#### Rule 3: Payment Endpoint Rate Limit

- **Name**: Payment Endpoint Rate Limit
- **Expression**: `(http.request.uri.path contains "/api/v1/payments")`
- **Characteristics**: IP Address
- **Period**: 60 seconds
- **Requests**: 10
- **Action**: Block for 120 seconds

### 4. Enable Bot Fight Mode

Navigate to **Security** → **Bots**

**For Free/Pro Plans:**

- Enable **Bot Fight Mode**

**For Business/Enterprise Plans:**

- Enable **Super Bot Fight Mode**
- Configure bot scores:
  - Score < 30: Block
  - Score 30-50: Challenge
  - Score > 50: Allow

### 5. Configure Firewall Rules

Navigate to **Security** → **WAF** → **Firewall Rules**

#### Rule 1: Block Suspicious Countries (Optional)

```
(ip.geoip.country in {"CN" "RU" "KP"}) and
not (ip.src in {<your-whitelist-ips>})
→ Action: Challenge (Managed Challenge)
```

#### Rule 2: Block Suspicious ASNs (Optional)

```
(ip.geoip.asnum in {<suspicious-asns>})
→ Action: Challenge
```

#### Rule 3: Require HTTPS

```
(ssl eq false) and (http.request.uri.path contains "/api/")
→ Action: Block
```

### 6. Configure DDoS Protection

Navigate to **Security** → **DDoS**

**Settings:**

- ✅ Enable HTTP DDoS Attack Protection
- ✅ Enable Network-layer DDoS Attack Protection
- Sensitivity: Medium (adjust based on traffic)

**Advanced:**

- Configure custom thresholds for your traffic patterns
- Set up DDoS alerts

### 7. Configure SSL/TLS

Navigate to **SSL/TLS**

**Settings:**

- SSL/TLS encryption mode: **Full (strict)**
- Minimum TLS Version: **TLS 1.2**
- ✅ Enable TLS 1.3
- ✅ Enable Automatic HTTPS Rewrites
- ✅ Enable Always Use HTTPS

### 8. Configure Caching (Optional)

Navigate to **Caching** → **Configuration**

**Cache Rules:**

- Don't cache API responses by default
- Cache static assets and public endpoints
- Set appropriate TTLs

### 9. Configure Page Rules

Navigate to **Rules** → **Page Rules**

#### Rule 1: API Gateway Settings

- **URL**: `api.yourdomain.com/api/*`
- **Settings**:
  - Cache Level: Bypass
  - Security Level: High
  - Browser Integrity Check: On

### 10. Set Up Analytics & Alerts

Navigate to **Analytics & Logs**

**Configure Alerts:**

- DDoS attack detected
- High request rate detected
- High error rate (5xx)
- High security events

**Configure Webhooks:**

- Set up Slack/Discord/Email notifications
- Configure webhook URLs for security events

## Configuration File

Save this configuration as `cloudflare-config.yaml` for documentation:

```yaml
# Cloudflare Configuration for NileLink API Gateway
domain: api.yourdomain.com

dns:
  proxy: true # Orange cloud enabled

ssl:
  mode: full-strict
  min_tls_version: '1.2'
  tls_1_3: true
  automatic_https_rewrites: true

waf:
  managed_rulesets:
    - cloudflare_managed
    - owasp_core
    - exposed_credentials

  custom_rules:
    - name: 'Block Bad Bots'
      expression: |
        (http.user_agent contains "bot" and not cf.client.bot) or
        (http.user_agent contains "crawler") or
        (http.user_agent contains "scraper")
      action: block

    - name: 'Require Valid User-Agent'
      expression: |
        (http.user_agent eq "") or
        (len(http.user_agent) < 10)
      action: managed_challenge

rate_limiting:
  - name: 'Global API Rate Limit'
    match: '/api/*'
    period: 10s
    requests: 100
    action: block
    duration: 60s

  - name: 'Auth Rate Limit'
    match: '/api/v1/auth/login|/api/v1/auth/register'
    period: 60s
    requests: 5
    action: block
    duration: 300s

  - name: 'Payment Rate Limit'
    match: '/api/v1/payments*'
    period: 60s
    requests: 10
    action: block
    duration: 120s

bot_management:
  mode: super_bot_fight # or bot_fight for free plan
  thresholds:
    block: 30
    challenge: 50

ddos_protection:
  http: true
  network: true
  sensitivity: medium

page_rules:
  - match: 'api.yourdomain.com/api/*'
    settings:
      cache_level: bypass
      security_level: high
      browser_integrity_check: true

alerts:
  - type: ddos_attack_detected
    channels: [email, slack]
  - type: high_request_rate
    threshold: 1000
    channels: [slack]
```

## API Integration

### Get Client IP Behind Cloudflare

Cloudflare adds headers to identify the original client IP:

```typescript
function getClientIP(req: Request): string {
  // Cloudflare header (most reliable)
  const cfConnectingIP = req.headers['cf-connecting-ip'];
  if (cfConnectingIP) {
    return cfConnectingIP as string;
  }

  // Standard forwarded header
  const forwarded = req.headers['x-forwarded-for'] as string;
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }

  return req.ip || 'unknown';
}
```

### Access Cloudflare Bot Score

```typescript
function getBotScore(req: Request): number {
  // Available in Business/Enterprise plans
  const botScore = req.headers['cf-bot-score'];
  return botScore ? parseInt(botScore as string, 10) : 100;
}

function isSuspiciousBot(req: Request): boolean {
  const score = getBotScore(req);
  return score < 30; // Low score = likely bot
}
```

### Get Cloudflare Ray ID

Useful for debugging and support:

```typescript
function getCloudflareRayID(req: Request): string | null {
  return (req.headers['cf-ray'] as string) || null;
}
```

## Testing

### Test Rate Limiting

```bash
# Should be blocked after 100 requests in 10 seconds
for i in {1..110}; do
  curl -s -o /dev/null -w "%{http_code}\n" \
    https://api.yourdomain.com/api/v1/orders
done
```

### Test Bot Detection

```bash
# Should be challenged or blocked
curl -A "BadBot/1.0" https://api.yourdomain.com/api/v1/orders

# Should work fine
curl -A "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/91.0" \
  https://api.yourdomain.com/api/v1/orders
```

### Test DDoS Protection

```bash
# Rapid fire requests (should be blocked)
ab -n 10000 -c 100 https://api.yourdomain.com/api/v1/orders
```

## Monitoring

### Cloudflare Dashboard

Monitor in **Analytics** → **Security**:

- Total threats blocked
- Threat types
- Top threat sources
- Bot traffic
- Rate limiting events

### API Logs

Use Cloudflare Logpush (Enterprise) or Logs (Business+):

```bash
# Configure Logpush to S3/GCS/Azure
cloudflare-cli logpush create \
  --dataset=http_requests \
  --destination=s3://your-bucket/logs \
  --fields=all
```

## Cost Optimization

### Free Plan

- Basic DDoS protection
- Bot Fight Mode
- 5 page rules
- No rate limiting rules

### Pro Plan ($20/month)

- Enhanced DDoS protection
- Advanced bot protection
- 20 page rules
- No rate limiting rules

### Business Plan ($200/month)

- Super Bot Fight Mode
- 50 page rules
- 100 rate limiting rules
- Advanced security features
- Logpull API access

### Enterprise Plan (Custom)

- Advanced DDoS protection
- Custom rate limiting
- Custom SSL
- 24/7 support
- Logpush
- Bot score API

## Best Practices

1. **Start with Cloudflare + Origin Rate Limiting**
   - Cloudflare handles edge protection
   - Origin handles granular business logic

2. **Use Managed Challenges**
   - Less intrusive than CAPTCHA
   - Better UX for legitimate users

3. **Monitor False Positives**
   - Review blocked requests regularly
   - Adjust rules if blocking legitimate traffic

4. **Whitelist Known IPs**
   - Office IPs
   - Partner IPs
   - Monitoring services

5. **Use Analytics**
   - Review security analytics weekly
   - Identify attack patterns
   - Adjust rules accordingly

6. **Keep Rules Updated**
   - Review and update rules quarterly
   - Remove unused rules
   - Add new patterns as threats evolve

## Troubleshooting

### Legitimate Users Being Blocked

1. Check Cloudflare Firewall Events
2. Review rate limiting rules
3. Check bot score if available
4. Whitelist user's IP if necessary

### API Not Working After Cloudflare Setup

1. Verify SSL/TLS mode is correct
2. Check origin server is accessible
3. Review firewall rules
4. Check DNS propagation

### Rate Limiting Too Strict

1. Review rate limiting rules in Cloudflare
2. Adjust thresholds
3. Add exceptions for specific endpoints
4. Consider using managed challenges instead of blocks

## Support

- Cloudflare Support: https://support.cloudflare.com
- Community: https://community.cloudflare.com
- Documentation: https://developers.cloudflare.com

## Additional Resources

- [Cloudflare DDoS Protection](https://developers.cloudflare.com/ddos-protection/)
- [Cloudflare Rate Limiting](https://developers.cloudflare.com/waf/rate-limiting-rules/)
- [Cloudflare Bot Management](https://developers.cloudflare.com/bots/)
- [Cloudflare WAF](https://developers.cloudflare.com/waf/)
