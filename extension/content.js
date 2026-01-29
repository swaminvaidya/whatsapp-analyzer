// Content script - runs on WhatsApp Web
// Adds "Get Summary" button to WhatsApp interface

(function() {
  'use strict';
  
  let analyzeBtnAdded = false;
  const SERVER_URL = 'https://your-app.onrender.com'; // User will update this
  
  // Add analyze button to WhatsApp header
  function addAnalyzeButton() {
    if (analyzeBtnAdded) return;
    
    // Find the chat header
    const header = document.querySelector('header[data-testid="conversation-header"]');
    if (!header) {
      setTimeout(addAnalyzeButton, 1000);
      return;
    }
    
    // Create button container
    const btnContainer = document.createElement('div');
    btnContainer.id = 'wa-analyzer-btn';
    btnContainer.style.cssText = `
      position: relative;
      display: inline-flex;
      align-items: center;
      margin-left: 10px;
    `;
    
    // Create analyze button
    const analyzeBtn = document.createElement('button');
    analyzeBtn.innerHTML = '📊 Get Summary';
    analyzeBtn.title = 'Analyze this chat with AI';
    analyzeBtn.style.cssText = `
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 20px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
    `;
    
    analyzeBtn.addEventListener('mouseenter', () => {
      analyzeBtn.style.transform = 'translateY(-2px)';
      analyzeBtn.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.4)';
    });
    
    analyzeBtn.addEventListener('mouseleave', () => {
      analyzeBtn.style.transform = 'translateY(0)';
      analyzeBtn.style.boxShadow = '0 2px 8px rgba(102, 126, 234, 0.3)';
    });
    
    analyzeBtn.addEventListener('click', showAnalyzeModal);
    
    btnContainer.appendChild(analyzeBtn);
    
    // Add to header
    const rightSection = header.querySelector('[data-testid="conversation-info-header"]') || header;
    rightSection.appendChild(btnContainer);
    
    analyzeBtnAdded = true;
    console.log('WhatsApp Analyzer button added!');
  }
  
  // Show modal with export options
  function showAnalyzeModal() {
    // Create modal overlay
    const overlay = document.createElement('div');
    overlay.id = 'wa-analyzer-modal';
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.7);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      backdrop-filter: blur(4px);
    `;
    
    // Create modal
    const modal = document.createElement('div');
    modal.style.cssText = `
      background: white;
      border-radius: 16px;
      padding: 30px;
      max-width: 500px;
      width: 90%;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      animation: slideIn 0.3s ease-out;
    `;
    
    modal.innerHTML = `
      <style>
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      </style>
      
      <h2 style="margin: 0 0 10px 0; font-size: 24px; color: #1a1a2e;">
        📊 Analyze WhatsApp Chat
      </h2>
      
      <p style="color: #636e72; margin-bottom: 25px;">
        Export and analyze this chat with AI-powered categorization
      </p>
      
      <div style="margin-bottom: 20px;">
        <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #2d3436;">
          Date Range (Optional)
        </label>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div>
            <label style="display: block; font-size: 12px; color: #636e72; margin-bottom: 4px;">
              From:
            </label>
            <input type="date" id="wa-start-date" style="
              width: 100%;
              padding: 10px;
              border: 2px solid #dfe6e9;
              border-radius: 8px;
              font-size: 14px;
            ">
          </div>
          
          <div>
            <label style="display: block; font-size: 12px; color: #636e72; margin-bottom: 4px;">
              To:
            </label>
            <input type="date" id="wa-end-date" style="
              width: 100%;
              padding: 10px;
              border: 2px solid #dfe6e9;
              border-radius: 8px;
              font-size: 14px;
            ">
          </div>
        </div>
        
        <div style="margin-top: 10px;">
          <button id="wa-preset-today" style="
            background: #e0e7ff;
            color: #667eea;
            border: none;
            padding: 6px 12px;
            border-radius: 6px;
            margin-right: 8px;
            cursor: pointer;
            font-size: 12px;
          ">Today</button>
          
          <button id="wa-preset-week" style="
            background: #e0e7ff;
            color: #667eea;
            border: none;
            padding: 6px 12px;
            border-radius: 6px;
            margin-right: 8px;
            cursor: pointer;
            font-size: 12px;
          ">Last 7 Days</button>
          
          <button id="wa-preset-month" style="
            background: #e0e7ff;
            color: #667eea;
            border: none;
            padding: 6px 12px;
            border-radius: 6px;
            cursor: pointer;
            font-size: 12px;
          ">Last 30 Days</button>
        </div>
      </div>
      
      <div id="wa-status" style="
        padding: 12px;
        background: #f8f9fa;
        border-radius: 8px;
        margin-bottom: 20px;
        font-size: 14px;
        color: #636e72;
        display: none;
      "></div>
      
      <div style="display: flex; gap: 10px; justify-content: flex-end;">
        <button id="wa-cancel-btn" style="
          background: #f8f9fa;
          color: #2d3436;
          border: 2px solid #dfe6e9;
          padding: 12px 24px;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        ">Cancel</button>
        
        <button id="wa-export-btn" style="
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        ">📤 Export & Analyze</button>
      </div>
    `;
    
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    
    // Add event listeners
    document.getElementById('wa-cancel-btn').addEventListener('click', () => {
      overlay.remove();
    });
    
    document.getElementById('wa-export-btn').addEventListener('click', () => {
      exportAndAnalyze();
    });
    
    // Preset buttons
    document.getElementById('wa-preset-today').addEventListener('click', () => {
      const today = new Date().toISOString().split('T')[0];
      document.getElementById('wa-start-date').value = today;
      document.getElementById('wa-end-date').value = today;
    });
    
    document.getElementById('wa-preset-week').addEventListener('click', () => {
      const today = new Date();
      const weekAgo = new Date(today - 7 * 24 * 60 * 60 * 1000);
      document.getElementById('wa-start-date').value = weekAgo.toISOString().split('T')[0];
      document.getElementById('wa-end-date').value = today.toISOString().split('T')[0];
    });
    
    document.getElementById('wa-preset-month').addEventListener('click', () => {
      const today = new Date();
      const monthAgo = new Date(today - 30 * 24 * 60 * 60 * 1000);
      document.getElementById('wa-start-date').value = monthAgo.toISOString().split('T')[0];
      document.getElementById('wa-end-date').value = today.toISOString().split('T')[0];
    });
    
    // Close on overlay click
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.remove();
      }
    });
  }
  
  // Export chat and send to server
  async function exportAndAnalyze() {
    const statusDiv = document.getElementById('wa-status');
    const exportBtn = document.getElementById('wa-export-btn');
    
    statusDiv.style.display = 'block';
    statusDiv.textContent = '📤 Exporting chat messages...';
    exportBtn.disabled = true;
    exportBtn.style.opacity = '0.6';
    
    try {
      // Export chat (simplified - in production, this would trigger WhatsApp's export)
      statusDiv.textContent = '⚠️ Please export chat manually:';
      statusDiv.innerHTML = `
        <strong>Manual Export Required:</strong><br>
        1. Click ⋮ menu in chat header<br>
        2. Select "More" → "Export chat"<br>
        3. Choose "Without media"<br>
        4. Save the .txt file<br>
        5. Upload it below:<br><br>
        <input type="file" id="wa-file-input" accept=".txt" style="
          width: 100%;
          padding: 10px;
          border: 2px dashed #667eea;
          border-radius: 8px;
          cursor: pointer;
        ">
      `;
      
      // Handle file upload
      document.getElementById('wa-file-input').addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        statusDiv.textContent = '🤖 Analyzing with AI...';
        
        // Create form data
        const formData = new FormData();
        formData.append('chatExport', file);
        formData.append('startDate', document.getElementById('wa-start-date').value);
        formData.append('endDate', document.getElementById('wa-end-date').value);
        
        // Send to server
        const response = await fetch(`${SERVER_URL}/api/analyze`, {
          method: 'POST',
          body: formData
        });
        
        if (!response.ok) {
          throw new Error(`Server error: ${response.status}`);
        }
        
        const result = await response.json();
        
        // Show results
        showResults(result);
        
      });
      
    } catch (error) {
      console.error('Export error:', error);
      statusDiv.style.background = '#fee';
      statusDiv.style.color = '#c00';
      statusDiv.textContent = `❌ Error: ${error.message}`;
      exportBtn.disabled = false;
      exportBtn.style.opacity = '1';
    }
  }
  
  // Show analysis results
  function showResults(data) {
    const overlay = document.getElementById('wa-analyzer-modal');
    if (!overlay) return;
    
    // Create results view
    const resultsHTML = `
      <h2 style="margin: 0 0 20px 0; font-size: 24px; color: #1a1a2e;">
        ✅ Analysis Complete
      </h2>
      
      <div style="max-height: 60vh; overflow-y: auto; padding-right: 10px;">
        <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
          <strong>📊 Summary:</strong><br>
          • ${data.totalMessages} messages analyzed<br>
          • ${data.participants} participants<br>
          • ${data.voiceNotes} voice notes<br>
          • Range: ${data.dateRange.start} to ${data.dateRange.end}
        </div>
        
        ${data.categories.todos.length > 0 ? `
        <div style="margin-bottom: 15px;">
          <h3 style="margin: 0 0 10px 0; color: #667eea;">📋 To-Do List (${data.categories.todos.length})</h3>
          <ul style="margin: 0; padding-left: 20px;">
            ${data.categories.todos.map(item => `<li style="margin-bottom: 5px;">${item}</li>`).join('')}
          </ul>
        </div>
        ` : ''}
        
        ${data.categories.shopping.length > 0 ? `
        <div style="margin-bottom: 15px;">
          <h3 style="margin: 0 0 10px 0; color: #667eea;">🛒 Shopping List (${data.categories.shopping.length})</h3>
          <ul style="margin: 0; padding-left: 20px;">
            ${data.categories.shopping.map(item => `<li style="margin-bottom: 5px;">${item}</li>`).join('')}
          </ul>
        </div>
        ` : ''}
        
        ${data.categories.events.length > 0 ? `
        <div style="margin-bottom: 15px;">
          <h3 style="margin: 0 0 10px 0; color: #667eea;">📅 Events (${data.categories.events.length})</h3>
          <ul style="margin: 0; padding-left: 20px;">
            ${data.categories.events.map(item => `<li style="margin-bottom: 5px;">${item}</li>`).join('')}
          </ul>
        </div>
        ` : ''}
        
        ${data.categories.financial.length > 0 ? `
        <div style="margin-bottom: 15px;">
          <h3 style="margin: 0 0 10px 0; color: #667eea;">💰 Financial (${data.categories.financial.length})</h3>
          <ul style="margin: 0; padding-left: 20px;">
            ${data.categories.financial.map(item => `<li style="margin-bottom: 5px;">${item}</li>`).join('')}
          </ul>
        </div>
        ` : ''}
        
        ${data.categories.decisions.length > 0 ? `
        <div style="margin-bottom: 15px;">
          <h3 style="margin: 0 0 10px 0; color: #667eea;">❓ Decisions Needed (${data.categories.decisions.length})</h3>
          <ul style="margin: 0; padding-left: 20px;">
            ${data.categories.decisions.map(item => `<li style="margin-bottom: 5px;">${item}</li>`).join('')}
          </ul>
        </div>
        ` : ''}
        
        ${data.categories.ideas.length > 0 ? `
        <div style="margin-bottom: 15px;">
          <h3 style="margin: 0 0 10px 0; color: #667eea;">💡 Ideas (${data.categories.ideas.length})</h3>
          <ul style="margin: 0; padding-left: 20px;">
            ${data.categories.ideas.map(item => `<li style="margin-bottom: 5px;">${item}</li>`).join('')}
          </ul>
        </div>
        ` : ''}
        
        ${data.categories.info.length > 0 ? `
        <div style="margin-bottom: 15px;">
          <h3 style="margin: 0 0 10px 0; color: #667eea;">ℹ️ Important Info (${data.categories.info.length})</h3>
          <ul style="margin: 0; padding-left: 20px;">
            ${data.categories.info.map(item => `<li style="margin-bottom: 5px;">${item}</li>`).join('')}
          </ul>
        </div>
        ` : ''}
      </div>
      
      <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 20px;">
        <button id="wa-copy-btn" style="
          background: #667eea;
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
        ">📋 Copy Summary</button>
        
        <button id="wa-close-btn" style="
          background: #f8f9fa;
          color: #2d3436;
          border: 2px solid #dfe6e9;
          padding: 12px 24px;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
        ">Close</button>
      </div>
    `;
    
    overlay.innerHTML = `
      <div style="
        background: white;
        border-radius: 16px;
        padding: 30px;
        max-width: 600px;
        width: 90%;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      ">
        ${resultsHTML}
      </div>
    `;
    
    // Add event listeners
    document.getElementById('wa-close-btn').addEventListener('click', () => {
      overlay.remove();
    });
    
    document.getElementById('wa-copy-btn').addEventListener('click', () => {
      // Copy summary to clipboard
      const summary = JSON.stringify(data, null, 2);
      navigator.clipboard.writeText(summary);
      alert('Summary copied to clipboard!');
    });
  }
  
  // Initialize when page loads
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addAnalyzeButton);
  } else {
    addAnalyzeButton();
  }
  
  // Re-add button if navigating between chats
  const observer = new MutationObserver(() => {
    analyzeBtnAdded = false;
    addAnalyzeButton();
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
  
})();
