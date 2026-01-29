// WhatsApp Analyzer Server
// Optimized for Render Free Tier

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Configure multer for file uploads (memory storage for free tier efficiency)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB max
  }
});

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint (for UptimeRobot keep-alive)
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'WhatsApp Analyzer is running',
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    timestamp: new Date().toISOString()
  });
});

// Keep-alive ping endpoint
app.get('/ping', (req, res) => {
  res.json({ pong: true, timestamp: Date.now() });
});

// Parse WhatsApp export file
function parseWhatsAppExport(content) {
  const lines = content.split('\n');
  const messages = [];
  
  // WhatsApp export format: [DD/MM/YYYY, HH:MM:SS] Sender: Message
  const messageRegex = /\[(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s?[AP]M)?)\]\s+([^:]+):\s+(.*)/i;
  
  let currentMessage = null;
  
  for (const line of lines) {
    const match = line.match(messageRegex);
    
    if (match) {
      // New message
      if (currentMessage) {
        messages.push(currentMessage);
      }
      
      const [, date, time, sender, text] = match;
      currentMessage = {
        date,
        time,
        sender: sender.trim(),
        text: text.trim(),
        isVoiceNote: text.includes('<attached:') || text.includes('audio omitted') || text.includes('PTT-'),
        isMedia: text.includes('<attached:') || text.includes('image omitted') || text.includes('video omitted'),
        fullTimestamp: `${date} ${time}`
      };
    } else if (currentMessage && line.trim()) {
      // Continuation of previous message
      currentMessage.text += '\n' + line;
    }
  }
  
  if (currentMessage) {
    messages.push(currentMessage);
  }
  
  return messages;
}

// Filter messages by date range
function filterByDateRange(messages, startDate, endDate) {
  if (!startDate && !endDate) return messages;
  
  return messages.filter(msg => {
    const msgDate = parseWhatsAppDate(msg.date);
    if (!msgDate) return true;
    
    if (startDate && msgDate < startDate) return false;
    if (endDate && msgDate > endDate) return false;
    return true;
  });
}

// Parse WhatsApp date format
function parseWhatsAppDate(dateStr) {
  // Handle formats: DD/MM/YY, DD/MM/YYYY, M/D/YY, etc.
  const parts = dateStr.split('/');
  if (parts.length !== 3) return null;
  
  let [day, month, year] = parts.map(p => parseInt(p, 10));
  
  // Handle 2-digit years
  if (year < 100) {
    year += year < 50 ? 2000 : 1900;
  }
  
  // Create date (month is 0-indexed)
  return new Date(year, month - 1, day);
}

// Categorize messages with AI
async function categorizeMessages(messages) {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn('No Anthropic API key - skipping AI categorization');
    return basicCategorization(messages);
  }
  
  try {
    // Prepare message summary for AI
    const messageSummary = messages.slice(0, 500).map(msg => 
      `[${msg.sender}]: ${msg.text.substring(0, 200)}`
    ).join('\n');
    
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 2000,
        messages: [{
          role: 'user',
          content: `Analyze these WhatsApp messages and categorize them into lists. Extract and organize:

1. TO-DO ITEMS: Tasks, action items, things to do (include who's responsible if mentioned)
2. SHOPPING LIST: Items to buy, groceries, purchases
3. EVENTS: Meetings, appointments, gatherings (with dates/times if mentioned)
4. FINANCIAL: Bills, expenses, money matters, costs, budgets
5. DECISIONS NEEDED: Questions, choices to make, pending decisions
6. IDEAS: Suggestions, proposals, brainstorming
7. IMPORTANT INFO: Phone numbers, addresses, links, key information

Messages:
${messageSummary}

Return your response in this exact JSON format:
{
  "todos": ["item 1 (person)", "item 2"],
  "shopping": ["item 1", "item 2"],
  "events": ["event 1 - date/time", "event 2"],
  "financial": ["expense 1 - $amount", "expense 2"],
  "decisions": ["decision 1", "decision 2"],
  "ideas": ["idea 1", "idea 2"],
  "info": ["contact info", "important detail"]
}

Return ONLY valid JSON, no other text.`
        }]
      })
    });
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }
    
    const data = await response.json();
    let aiResponse = data.content[0].text.trim();
    
    // Clean up response - remove markdown code blocks if present
    aiResponse = aiResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    const categories = JSON.parse(aiResponse);
    
    return {
      todos: categories.todos || [],
      shopping: categories.shopping || [],
      events: categories.events || [],
      financial: categories.financial || [],
      decisions: categories.decisions || [],
      ideas: categories.ideas || [],
      info: categories.info || [],
      voiceNotes: messages.filter(m => m.isVoiceNote).map(m => ({
        sender: m.sender,
        timestamp: m.fullTimestamp,
        note: 'Voice note - transcription available with audio file'
      }))
    };
    
  } catch (error) {
    console.error('AI categorization error:', error);
    return basicCategorization(messages);
  }
}

// Basic categorization (fallback without AI)
function basicCategorization(messages) {
  const categories = {
    todos: [],
    shopping: [],
    events: [],
    financial: [],
    decisions: [],
    ideas: [],
    info: [],
    voiceNotes: []
  };
  
  const todoKeywords = ['todo', 'task', 'need to', 'should', 'must', 'have to', 'remind', 'don\'t forget'];
  const shoppingKeywords = ['buy', 'purchase', 'shop', 'get', 'pick up', 'grocery', 'store'];
  const eventKeywords = ['meeting', 'appointment', 'event', 'party', 'dinner', 'lunch', 'gathering'];
  const financialKeywords = ['$', '₹', 'cost', 'price', 'bill', 'pay', 'expense', 'budget', 'money'];
  const decisionKeywords = ['?', 'should we', 'what do you think', 'decide', 'choice', 'opinion'];
  const ideaKeywords = ['idea', 'suggest', 'how about', 'what if', 'maybe we', 'could we'];
  
  messages.forEach(msg => {
    const text = msg.text.toLowerCase();
    const fullText = `[${msg.sender}] ${msg.text}`;
    
    if (msg.isVoiceNote) {
      categories.voiceNotes.push({
        sender: msg.sender,
        timestamp: msg.fullTimestamp,
        note: 'Voice note - upload audio file for transcription'
      });
    }
    
    if (todoKeywords.some(kw => text.includes(kw))) {
      categories.todos.push(fullText.substring(0, 200));
    }
    
    if (shoppingKeywords.some(kw => text.includes(kw))) {
      categories.shopping.push(fullText.substring(0, 200));
    }
    
    if (eventKeywords.some(kw => text.includes(kw))) {
      categories.events.push(fullText.substring(0, 200));
    }
    
    if (financialKeywords.some(kw => text.includes(kw))) {
      categories.financial.push(fullText.substring(0, 200));
    }
    
    if (decisionKeywords.some(kw => text.includes(kw))) {
      categories.decisions.push(fullText.substring(0, 200));
    }
    
    if (ideaKeywords.some(kw => text.includes(kw))) {
      categories.ideas.push(fullText.substring(0, 200));
    }
    
    // Extract phone numbers, emails, URLs
    const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
    const urlRegex = /https?:\/\/[^\s]+/g;
    
    const phones = msg.text.match(phoneRegex);
    const emails = msg.text.match(emailRegex);
    const urls = msg.text.match(urlRegex);
    
    if (phones) categories.info.push(...phones.map(p => `📞 ${p} (${msg.sender})`));
    if (emails) categories.info.push(...emails.map(e => `📧 ${e} (${msg.sender})`));
    if (urls) categories.info.push(...urls.map(u => `🔗 ${u}`));
  });
  
  return categories;
}

// Generate summary
function generateSummary(messages, categories, dateRange) {
  const senderCounts = {};
  messages.forEach(msg => {
    senderCounts[msg.sender] = (senderCounts[msg.sender] || 0) + 1;
  });
  
  const topSenders = Object.entries(senderCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  
  return {
    totalMessages: messages.length,
    dateRange,
    participants: Object.keys(senderCounts).length,
    topSenders,
    voiceNotes: categories.voiceNotes.length,
    categories,
    generatedAt: new Date().toISOString()
  };
}

// Main analysis endpoint
app.post('/api/analyze', upload.single('chatExport'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    // Parse the uploaded file
    const content = req.file.buffer.toString('utf-8');
    const messages = parseWhatsAppExport(content);
    
    if (messages.length === 0) {
      return res.status(400).json({ error: 'No messages found in export file' });
    }
    
    // Get date range from request
    const { startDate, endDate } = req.body;
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;
    
    // Filter messages by date
    const filteredMessages = filterByDateRange(messages, start, end);
    
    if (filteredMessages.length === 0) {
      return res.status(400).json({ error: 'No messages in selected date range' });
    }
    
    // Categorize messages
    const categories = await categorizeMessages(filteredMessages);
    
    // Generate summary
    const summary = generateSummary(filteredMessages, categories, {
      start: startDate || 'Beginning',
      end: endDate || 'End'
    });
    
    res.json(summary);
    
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ 
      error: 'Failed to analyze chat',
      message: error.message 
    });
  }
});

// Transcribe voice note endpoint
app.post('/api/transcribe', upload.single('voiceNote'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file uploaded' });
    }
    
    // TODO: Implement Whisper API transcription
    // For now, return placeholder
    res.json({
      transcription: 'Voice transcription coming soon - upload audio files for automatic transcription',
      duration: 0,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Transcription error:', error);
    res.status(500).json({ error: 'Failed to transcribe audio' });
  }
});

// Serve frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handling
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// Start server
app.listen(PORT, () => {
  console.log('');
  console.log('🚀 WhatsApp Analyzer Started');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`📱 Server running on port ${PORT}`);
  console.log(`🌐 URL: http://localhost:${PORT}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('');
  console.log('📍 Endpoints:');
  console.log(`   GET  /health           - Health check (for UptimeRobot)`);
  console.log(`   GET  /ping             - Keep-alive ping`);
  console.log(`   POST /api/analyze      - Analyze WhatsApp export`);
  console.log(`   POST /api/transcribe   - Transcribe voice note`);
  console.log('');
  
  if (!process.env.ANTHROPIC_API_KEY) {
    console.log('⚠️  WARNING: ANTHROPIC_API_KEY not set!');
    console.log('   AI categorization will use basic keyword matching');
    console.log('');
  } else {
    console.log('✅ Anthropic API key configured (using Haiku model)');
    console.log('');
  }
  
  console.log('💡 FREE TIER OPTIMIZATION:');
  console.log('   • Set up UptimeRobot to ping /health every 5 min');
  console.log('   • This keeps the app awake on Render free tier');
  console.log('   • See SETUP_GUIDE.md for instructions');
  console.log('');
  
  console.log('Press Ctrl+C to stop');
  console.log('');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\nSIGINT received, shutting down gracefully...');
  process.exit(0);
});
