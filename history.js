// js/history.js
// History management with localStorage persistence

class HistoryManager {
  constructor() {
    this.history = [];
    this.maxEntries = 100;
    this.storageKey = 'voicecalc_history';
    this.currentIndex = -1;
    
    // DOM elements
    this.historyList = document.getElementById('historyList');
    this.historyPreview = document.getElementById('historyPreview');
    this.clearHistoryBtn = document.getElementById('clearHistoryBtn');
    this.closeHistoryBtn = document.getElementById('closeHistoryBtn');
    this.historyModal = document.getElementById('historyModal');
    this.showHistoryBtn = document.querySelector('[data-action="showHistory"]');
    this.clearHistoryActionBtn = document.querySelector('[data-action="clearHistory"]');
    
    this.init();
  }

  init() {
    // Load history from localStorage
    this.loadFromStorage();
    this.updateUI();
    this.updateStats();

    // Event listeners
    this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());
    this.closeHistoryBtn.addEventListener('click', () => this.closeModal());
    
    // Show history button (in grid)
    if (this.showHistoryBtn) {
      this.showHistoryBtn.addEventListener('click', () => this.openModal());
    }
    
    // Clear history button (in grid)
    if (this.clearHistoryActionBtn) {
      this.clearHistoryActionBtn.addEventListener('click', () => {
        if (this.history.length > 0) {
          if (confirm('Clear all history entries?')) {
            this.clearHistory();
          }
        }
      });
    }

    // Click outside modal to close
    this.historyModal.addEventListener('click', (e) => {
      if (e.target === this.historyModal) {
        this.closeModal();
      }
    });

    // Keyboard shortcut: Escape to close modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.historyModal.classList.contains('visible')) {
        this.closeModal();
      }
    });
  }

  loadFromStorage() {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        this.history = JSON.parse(stored);
        // Ensure it's an array
        if (!Array.isArray(this.history)) {
          this.history = [];
        }
        // Limit to maxEntries
        if (this.history.length > this.maxEntries) {
          this.history = this.history.slice(-this.maxEntries);
        }
      } else {
        this.history = [];
      }
    } catch (e) {
      console.warn('Failed to load history from localStorage:', e);
      this.history = [];
    }
    
    this.currentIndex = this.history.length - 1;
  }

  saveToStorage() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.history));
    } catch (e) {
      console.warn('Failed to save history to localStorage:', e);
    }
  }

  addEntry(expression, result) {
    if (!expression || expression.trim() === '') return;
    if (result === undefined || result === null || result === '') return;
    if (result === 'Error' || result === 'Infinity' || result === '-Infinity' || result === 'NaN') return;

    const entry = {
      id: Date.now() + Math.random().toString(36).substr(2, 6),
      expression: expression.trim(),
      result: String(result).trim(),
      timestamp: new Date().toLocaleString()
    };

    // Avoid duplicate identical entries (optional)
    const lastEntry = this.history[this.history.length - 1];
    if (lastEntry && 
        lastEntry.expression === entry.expression && 
        lastEntry.result === entry.result) {
      // Update timestamp instead of adding duplicate
      lastEntry.timestamp = entry.timestamp;
      this.saveToStorage();
      this.updateUI();
      this.updateStats();
      return;
    }

    this.history.push(entry);
    
    // Limit history size
    if (this.history.length > this.maxEntries) {
      this.history = this.history.slice(-this.maxEntries);
    }
    
    this.currentIndex = this.history.length - 1;
    this.saveToStorage();
    this.updateUI();
    this.updateStats();
  }

  clearHistory() {
    if (this.history.length === 0) return;
    this.history = [];
    this.currentIndex = -1;
    this.saveToStorage();
    this.updateUI();
    this.updateStats();
    this.closeModal();
  }

  getAll() {
    return this.history;
  }

  getLast() {
    return this.history.length > 0 ? this.history[this.history.length - 1] : null;
  }

  getCount() {
    return this.history.length;
  }

  updateUI() {
    this.updateHistoryList();
    this.updateHistoryPreview();
  }

  updateHistoryList() {
    if (!this.historyList) return;
    
    if (this.history.length === 0) {
      this.historyList.innerHTML = `
        <div style="text-align: center; padding: 2rem; color: var(--text-secondary); opacity: 0.6;">
          No calculations yet
        </div>
      `;
      return;
    }

    // Show newest first (reversed)
    const reversed = [...this.history].reverse();
    this.historyList.innerHTML = reversed.map(entry => `
      <div class="history-item" data-id="${entry.id}">
        <span class="h-expr">${this.escapeHtml(entry.expression)} = </span>
        <span class="h-result">${this.escapeHtml(entry.result)}</span>
      </div>
    `).join('');
  }

  updateHistoryPreview() {
    if (!this.historyPreview) return;
    
    if (this.history.length === 0) {
      this.historyPreview.textContent = '';
      return;
    }
    
    const last = this.getLast();
    if (last) {
      this.historyPreview.textContent = `${last.expression} = ${last.result}`;
    }
  }

  updateStats() {
    // Update total calculations count (history entries count)
    const statHistory = document.getElementById('statHistory');
    if (statHistory) {
      statHistory.textContent = this.history.length;
    }
    
    // Also update total calculations (same as history count for this app)
    const statTotal = document.getElementById('statTotal');
    if (statTotal) {
      statTotal.textContent = this.history.length;
    }
  }

  openModal() {
    this.historyModal.classList.add('visible');
    document.body.style.overflow = 'hidden';
  }

  closeModal() {
    this.historyModal.classList.remove('visible');
    document.body.style.overflow = '';
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // Get history for display or export
  getHistoryForDisplay() {
    return this.history.map(entry => ({
      expression: entry.expression,
      result: entry.result,
      timestamp: entry.timestamp
    }));
  }
}

// Initialize history manager
let historyManager;

document.addEventListener('DOMContentLoaded', () => {
  historyManager = new HistoryManager();
  window.historyManager = historyManager;
});