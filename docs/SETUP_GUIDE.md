# 🚀 WhatsApp Analyzer - Complete Setup Guide

## ⚡ Free Tier Deployment with UptimeRobot Keep-Alive

This guide shows you how to deploy WhatsApp Analyzer on Render's **FREE tier** and keep it awake 24/7 using UptimeRobot.

---

## 📋 Prerequisites

- GitHub account
- Render account ([signup free](https://render.com))
- Anthropic API key ([get it here](https://console.anthropic.com/))
- UptimeRobot account ([signup free](https://uptimerobot.com))

---

## Step 1: Deploy to Render (5 minutes)

### 1.1 Push to GitHub

```bash
cd whatsapp-analyzer
git init
git add .
git commit -m "Initial commit - WhatsApp Analyzer"
git remote add origin https://github.com/YOUR_USERNAME/whatsapp-analyzer.git
git branch -M main
git push -u origin main
```

### 1.2 Deploy on Render

1. Go to [dashboard.render.com](https://dashboard.render.com/)
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repo
4. Configure:
   - **Name**: `whatsapp-analyzer`
   - **Root Directory**: `server`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: **Free** ✅

5. Add environment variable:
   - Key: `ANTHROPIC_API_KEY`
   - Value: `your-api-key-here`

6. Click **"Create Web Service"**

7. Wait 2-3 minutes for deployment

8. Copy your URL: `https://whatsapp-analyzer.onrender.com`

---

## Step 2: Set Up UptimeRobot Keep-Alive (2 minutes)

### Why UptimeRobot?

Render free tier **sleeps after 15 minutes** of inactivity. UptimeRobot pings your app every 5 minutes to keep it awake **24/7 for FREE**!

### 2.1 Create UptimeRobot Account

1. Go to [uptimerobot.com](https://uptimerobot.com)
2. Click **"Register"**
3. Create free account (no credit card needed)
4. Verify your email

### 2.2 Add Monitor

1. Click **"+ Add New Monitor"**

2. Configure:
   - **Monitor Type**: HTTP(s)
   - **Friendly Name**: WhatsApp Analyzer
   - **URL**: `https://whatsapp-analyzer.onrender.com/health`
   - **Monitoring Interval**: 5 minutes
   - **Monitor Timeout**: 30 seconds

3. Click **"Create Monitor"**

### 2.3 Verify It's Working

1. Wait 5 minutes
2. Check UptimeRobot dashboard
3. Status should show **"Up"** ✅
4. Your app is now awake 24/7!

**Free UptimeRobot allows:**
- ✅ 50 monitors (more than enough!)
- ✅ 5-minute interval checks
- ✅ Email alerts if app goes down
- ✅ Unlimited monitoring

---

## Step 3: Install Browser Extension (5 minutes)

### 3.1 Update Server URL in Extension

1. Open `extension/content.js`
2. Find line 6:
   ```javascript
   const SERVER_URL = 'https://your-app.onrender.com';
   ```
3. Replace with your actual Render URL:
   ```javascript
   const SERVER_URL = 'https://whatsapp-analyzer.onrender.com';
   ```

### 3.2 Install in Chrome

1. Open Chrome
2. Go to `chrome://extensions/`
3. Enable **"Developer mode"** (top right toggle)
4. Click **"Load unpacked"**
5. Select the `extension` folder
6. Extension installed! ✅

### 3.3 Test the Extension

1. Open [web.whatsapp.com](https://web.whatsapp.com)
2. Log in to WhatsApp Web
3. Open any group chat
4. Look for **"📊 Get Summary"** button in header
5. Click it to test!

---

## Step 4: First Analysis (2 minutes)

### 4.1 Export WhatsApp Chat

1. Open WhatsApp group chat
2. Click ⋮ menu (top right)
3. Select **"More"** → **"Export chat"**
4. Choose **"Without media"** (faster)
5. Save the `.txt` file

### 4.2 Upload and Analyze

1. Click **"📊 Get Summary"** button in extension
2. Upload the `.txt` file
3. Optional: Select date range
4. Click **"Export & Analyze"**
5. Wait 5-10 seconds
6. View categorized summary!

---

## 💰 Cost Breakdown

| Item | Cost |
|------|------|
| **Render Free Tier** | $0/month |
| **UptimeRobot Free Tier** | $0/month |
| **Claude API (per 1000 messages)** | ~$0.05 |
| **Total Fixed Cost** | **$0/month** ✅ |

**Variable cost**: Only when you use it (~$0.05 per analysis)

---

## 🎯 How It Works

```
┌─────────────────────────────────────────┐
│ UptimeRobot                             │
│ Pings /health every 5 minutes           │
│ Keeps app awake on free tier            │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│ Your Render App (Always Awake)          │
│ • Receives WhatsApp exports             │
│ • Analyzes with Claude Haiku            │
│ • Returns categorized summary           │
└─────────────────────────────────────────┘
              ↑
┌─────────────────────────────────────────┐
│ WhatsApp Web + Browser Extension        │
│ • User exports chat                     │
│ • Extension uploads to server           │
│ • Displays results                      │
└─────────────────────────────────────────┘
```

---

## 🔧 Configuration

### Update Server URL

If you change your Render app name or domain:

1. Update in `extension/content.js`:
   ```javascript
   const SERVER_URL = 'https://new-url.onrender.com';
   ```

2. Reload extension:
   - Go to `chrome://extensions/`
   - Click reload icon on your extension

### Update UptimeRobot URL

If you change Render app URL:

1. Go to UptimeRobot dashboard
2. Click "Edit" on your monitor
3. Update URL to new `/health` endpoint
4. Save

---

## 🎨 Customization

### Change Date Presets

Edit `extension/content.js` to add custom presets:

```javascript
// Add "Last 3 months" button
<button id="wa-preset-quarter" style="...">Last 90 Days</button>

// Add handler
document.getElementById('wa-preset-quarter').addEventListener('click', () => {
  const today = new Date();
  const quarterAgo = new Date(today - 90 * 24 * 60 * 60 * 1000);
  document.getElementById('wa-start-date').value = quarterAgo.toISOString().split('T')[0];
  document.getElementById('wa-end-date').value = today.toISOString().split('T')[0];
});
```

### Add More Categories

Edit `server/server.js` to add categories:

```javascript
// In AI prompt, add:
8. HEALTH: Exercise, diet, medical appointments
9. TRAVEL: Trip planning, bookings, itineraries

// In basicCategorization, add:
const healthKeywords = ['doctor', 'gym', 'exercise', 'diet'];
const travelKeywords = ['flight', 'hotel', 'trip', 'vacation'];
```

---

## 🐛 Troubleshooting

### Extension Button Not Appearing

**Problem**: No "Get Summary" button on WhatsApp Web

**Solutions**:
1. Refresh WhatsApp Web page
2. Check extension is enabled in `chrome://extensions/`
3. Make sure you're on `web.whatsapp.com` (not mobile)
4. Check browser console for errors (F12)

### App Shows "Waking Up..."

**Problem**: First request takes 60 seconds

**Solutions**:
1. Check UptimeRobot is set up correctly
2. Verify monitor status is "Up"
3. Wait 5 minutes after setup for first ping
4. Check Render logs for errors

### "Server Error" in Extension

**Problem**: Upload fails with error

**Solutions**:
1. Check Render app is deployed successfully
2. Verify `SERVER_URL` in extension matches Render URL
3. Check ANTHROPIC_API_KEY is set in Render
4. View Render logs for error details

### Analysis Takes Too Long

**Problem**: Processing >30 seconds

**Possible causes**:
- Very large chat export (100K+ messages)
- App just woke up from sleep
- API rate limiting

**Solutions**:
- Filter to smaller date range
- Wait for cold start to complete
- Check Anthropic API usage limits

### No Results Returned

**Problem**: Upload succeeds but no categories

**Possible causes**:
- Date range has no messages
- Export file format not recognized
- API key invalid

**Solutions**:
1. Check date range includes messages
2. Verify export is standard WhatsApp format
3. Test API key in Anthropic Console
4. Check server logs in Render

---

## 📊 Monitoring

### Check App Status

**UptimeRobot Dashboard:**
- View uptime percentage
- See response times
- Get downtime alerts

**Render Dashboard:**
- View deployment logs
- Monitor memory usage
- Check error rates

**Anthropic Console:**
- Track API usage
- Monitor costs
- Set billing alerts

---

## 🔄 Updates

### Update Server Code

```bash
# Make changes to server code
git add .
git commit -m "Update: description of changes"
git push

# Render auto-deploys in ~2 minutes
```

### Update Extension

```bash
# Make changes to extension
# Go to chrome://extensions/
# Click reload icon on WhatsApp Analyzer
```

---

## 🚀 Scaling

### When to Upgrade to Paid Tier ($7/month)

Consider upgrading when:
- ✅ 5+ active clients using daily
- ✅ Processing 100+ chats per month
- ✅ Need custom domain
- ✅ Want guaranteed uptime
- ✅ Need more memory (>512MB)

**Upgrade benefits:**
- No cold starts (instant response)
- 2GB RAM (handle larger exports)
- Custom domain support
- Priority support

### Multi-Client Setup

**Option 1: Shared Instance (Free Tier)**
- One deployment serves all clients
- UptimeRobot keeps it awake
- Cost: $0/month

**Option 2: Instance Per Client**
- Deploy separate app for each client
- Each on free tier
- Each with own UptimeRobot monitor
- Cost: $0/month (up to 50 clients!)

**Option 3: Paid Tier Multi-Tenant**
- One paid instance ($7/month)
- Add user authentication
- Database for user data
- Cost: $7/month total

---

## 💡 Tips for HNI Clients

### Positioning

**Pitch**: "AI-powered WhatsApp organization - never miss important messages"

**Value props:**
- ✅ Auto-categorize family/team chats
- ✅ Extract to-dos and shopping lists
- ✅ Track financial discussions
- ✅ Find important info instantly
- ✅ Transcribe voice notes (coming soon)

### Pricing Strategy

**Setup Fee**: $100-300 one-time
- Extension installation
- Training session
- Custom categories if needed

**Monthly**: $50-150/month
- Unlimited analyses
- Priority support
- Custom features

**Per-Use**: $10-25 per analysis
- Pay as you go
- Good for occasional users

### White-Label Option

Customize branding:
1. Change extension name/icon
2. Custom colors in UI
3. Your logo on results
4. Custom domain on Render

---

## ✅ Success Checklist

Before going live:

- [ ] Render app deployed successfully
- [ ] UptimeRobot monitor created and "Up"
- [ ] Extension installed and working
- [ ] Test analysis with sample chat
- [ ] Anthropic API key valid
- [ ] Billing alerts set up
- [ ] Extension SERVER_URL updated
- [ ] Tested with different date ranges
- [ ] Verified all categories work
- [ ] Documented for clients

---

## 🆘 Support

**Need help?**

1. Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
2. View Render deployment logs
3. Check UptimeRobot status
4. Review Anthropic API usage
5. Open GitHub issue

---

**Congratulations! Your WhatsApp Analyzer is live on free tier with 24/7 uptime!** 🎉

**Total setup time**: ~15 minutes  
**Total monthly cost**: $0 (free tier + UptimeRobot)  
**Per-analysis cost**: ~$0.05 (Claude API only)
