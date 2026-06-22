// js/theme.js
// Theme management with localStorage persistence

class ThemeManager {
  constructor() {
    this.themeKey = 'voicecalc_theme';
    this.currentTheme = 'dark'; // default
    this.themeToggle = document.getElementById('themeToggle');
    
    this.init();
  }

  init() {
    // Load saved theme from localStorage
    this.loadTheme();
    
    // Apply theme
    this.applyTheme(this.currentTheme);
    
    // Event listener for toggle button
    if (this.themeToggle) {
      this.themeToggle.addEventListener('click', () => this.toggleTheme());
    }

    // Listen for system preference changes (optional)
    // but we'll let user override with manual toggle
  }

  loadTheme() {
    try {
      const saved = localStorage.getItem(this.themeKey);
      if (saved === 'light' || saved === 'dark') {
        this.currentTheme = saved;
      } else {
        // Check system preference
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
          this.currentTheme = 'light';
        } else {
          this.currentTheme = 'dark'; // default
        }
      }
    } catch (e) {
      console.warn('Failed to load theme from localStorage:', e);
      this.currentTheme = 'dark';
    }
  }

  saveTheme(theme) {
    try {
      localStorage.setItem(this.themeKey, theme);
    } catch (e) {
      console.warn('Failed to save theme to localStorage:', e);
    }
  }

  applyTheme(theme) {
    if (theme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
      this.themeToggle.textContent = '🌙';
    } else {
      document.documentElement.removeAttribute('data-theme');
      this.themeToggle.textContent = '🌓';
    }
    this.currentTheme = theme;
  }

  toggleTheme() {
    const newTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
    this.applyTheme(newTheme);
    this.saveTheme(newTheme);
  }

  getCurrentTheme() {
    return this.currentTheme;
  }

  // Public method to set theme programmatically
  setTheme(theme) {
    if (theme === 'light' || theme === 'dark') {
      this.applyTheme(theme);
      this.saveTheme(theme);
    }
  }
}

// Initialize theme manager
let themeManager;

document.addEventListener('DOMContentLoaded', () => {
  themeManager = new ThemeManager();
  window.themeManager = themeManager;
});