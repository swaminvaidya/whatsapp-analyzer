# 📱 WhatsApp Analyzer

AI-powered WhatsApp chat analyzer with smart categorization. Export any WhatsApp chat and get organized summaries with to-do lists, shopping lists, events, and more!

![Status](https://img.shields.io/badge/status-production--ready-green.svg)
![Cost](https://img.shields.io/badge/hosting-FREE-brightgreen.svg)
![AI](https://img.shields.io/badge/AI-Claude%20Haiku-blue.svg)

---

## ✨ Features

### 🤖 AI-Powered Categorization
- **📋 To-Do Lists** - Extract tasks and action items (with assignees)
- **🛒 Shopping Lists** - Identify items to buy
- **📅 Events & Meetings** - Find appointments with dates/times
- **💰 Financial Items** - Track expenses, bills, budgets
- **❓ Decisions Needed** - Highlight pending questions
- **💡 Ideas & Suggestions** - Capture brainstorming
- **ℹ️ Important Info** - Extract contacts, links, addresses

### 🎯 Smart Features
- Date range filtering (today, week, month, custom)
- Automatic sender identification
- Voice note detection (transcription coming soon)
- Contact info extraction (phone/email/links)
- One-click export to PDF/clipboard

### 🚀 Browser Extension
- Adds "📊 Get Summary" button to WhatsApp Web
- One-click export and analysis
- Beautiful results display
- Copy summary to clipboard

---

## 💰 Costs

| Item | Cost |
|------|------|
| **Hosting (Render Free Tier)** | **$0/month** |
| **Keep-Alive (UptimeRobot)** | **$0/month** |
| **AI Analysis (Claude Haiku)** | **~$0.05 per 1,000 messages** |
| **Total Fixed Cost** | **$0/month** ✅ |

**Example**: Analyzing 10,000 messages = $0.50

---

## 🚀 Quick Deploy (5 Minutes)

### 1. Deploy to Render

```bash
# Clone and push to GitHub
git clone https://github.com/YOUR_USERNAME/whatsapp-analyzer.git
cd whatsapp-analyzer
git push origin main

# Deploy on Render
# 1. Go to dashboard.render.com
# 2. New + → Web Service
# 3. Connect repo
# 4. Set ANTHROPIC_API_KEY env variable
# 5. Deploy!
```

### 2. Set Up UptimeRobot (Keeps App Awake 24/7)

```
1. Go to uptimerobot.com
2. Add New Monitor
3. URL: https://your-app.onrender.com/health
4. Interval: 5 minutes
5. Done! App stays awake forever.
```

### 3. Install Browser Extension

```
1. Open chrome://extensions/
2. Enable Developer mode
3. Load unpacked → select 'extension' folder
4. Update SERVER_URL in content.js
5. Visit web.whatsapp.com
6. See "📊 Get Summary" button!
```

**Detailed guide**: See [SETUP_GUIDE.md](docs/SETUP_GUIDE.md)

---

## 📖 How to Use

### Method 1: Browser Extension (Easiest)

1. Open WhatsApp Web
2. Open any group chat
3. Click **"📊 Get Summary"** button
4. Export chat manually (WhatsApp's built-in export)
5. Upload the .txt file
6. Get instant categorized summary!

### Method 2: Web Upload

1. Export WhatsApp chat:
   - Open chat → ⋮ menu
   - More → Export chat
   - Without media → Save .txt
2. Visit your app URL
3. Upload .txt file
4. Select date range (optional)
5. Click "Analyze"
6. View results!

---

## 🎯 Use Cases

### Personal
- Organize family group chats
- Track shopping lists from messages
- Never miss to-dos mentioned in chats
- Find important info (addresses, phone numbers)

### Business
- Summarize team discussions
- Extract action items from meetings
- Track project decisions
- Monitor expenses mentioned

### HNI Clients
- Household staff coordination
- Event planning summaries
- Financial discussion tracking
- Travel itinerary extraction

---

## 🏗️ Architecture

```
┌──────────────────────────────────┐
│ WhatsApp Web + Extension         │
│ • User exports chat              │
│ • Extension uploads file         │
└──────────────────────────────────┘
             ↓
┌──────────────────────────────────┐
│ Server (Render Free Tier)        │
│ • Parse WhatsApp export          │
│ • Analyze with Claude Haiku      │
│ • Categorize messages            │
└──────────────────────────────────┘
             ↓
┌──────────────────────────────────┐
│ UptimeRobot (Keep-Alive)         │
│ • Pings /health every 5 min      │
│ • Keeps app awake 24/7           │
└──────────────────────────────────┘
```

---

## 🔧 Tech Stack

- **Backend**: Node.js + Express
- **AI**: Claude Haiku 4.5 (cost-optimized)
- **Frontend**: Vanilla JS (no frameworks)
- **Extension**: Chrome Extension Manifest V3
- **Hosting**: Render (free tier)
- **Keep-Alive**: UptimeRobot (free tier)

---

## 📊 API Endpoints

```
GET  /health              - Health check (for UptimeRobot)
GET  /ping                - Keep-alive ping
POST /api/analyze         - Analyze WhatsApp export
POST /api/transcribe      - Transcribe voice note (coming soon)
```

---

## 🎨 Customization

### Add Custom Categories

Edit `server/server.js`:

```javascript
// Add to AI prompt
8. HEALTH: Medical, fitness, diet items
9. TRAVEL: Trips, bookings, itineraries

// Add to response handling
health: categories.health || [],
travel: categories.travel || []
```

### Change Date Presets

Edit `extension/content.js`:

```javascript
// Add "Last 3 months" button
<button id="wa-preset-quarter">Last 90 Days</button>
```

### White-Label for Clients

1. Change extension name in `manifest.json`
2. Replace icons in `extension/icons/`
3. Update colors in `content.js` styles
4. Add your logo to results display

---

## 🐛 Troubleshooting

### Extension button not appearing
- Refresh WhatsApp Web
- Check extension is enabled
- View console for errors (F12)

### "Waking up..." delay
- Set up UptimeRobot monitor
- Wait 5 minutes for first ping
- Check monitor status

### Analysis fails
- Verify ANTHROPIC_API_KEY is set
- Check Render deployment logs
- Ensure export file is standard format

**Full guide**: See [SETUP_GUIDE.md](docs/SETUP_GUIDE.md)

---

## 🔄 Roadmap

- [x] WhatsApp export parsing
- [x] AI categorization
- [x] Browser extension
- [x] Date range filtering
- [x] Smart list extraction
- [ ] Voice note transcription (Whisper API)
- [ ] Multi-language support
- [ ] PDF export with formatting
- [ ] Email summaries
- [ ] Scheduled auto-analysis
- [ ] Mobile app version

---

## 💡 For HNI Client Business

### Pricing Strategy

**Setup**: $100-300 one-time
- Extension installation
- Training
- Customization

**Monthly**: $50-150/month
- Unlimited analyses
- Priority support

**Per-Use**: $10-25/analysis
- Pay as you go

### Value Proposition

"Never miss important messages in family or team WhatsApp groups. AI automatically organizes conversations into actionable lists - to-dos, shopping, events, and more."

---

## 📝 License

MIT License - See LICENSE file

---

## 🙏 Credits

- Built with Claude AI (Anthropic)
- Optimized for Render free tier
- Keep-alive by UptimeRobot

---

## 🆘 Support

- 📖 Documentation: [SETUP_GUIDE.md](docs/SETUP_GUIDE.md)
- 🐛 Issues: [GitHub Issues](https://github.com/YOUR_USERNAME/whatsapp-analyzer/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/YOUR_USERNAME/whatsapp-analyzer/discussions)

---

**Built with ❤️ for organizing WhatsApp chaos**

🎉 Deploy in 5 minutes • $0/month hosting • Smart AI categorization
