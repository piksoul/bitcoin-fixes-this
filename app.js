/**
 * Bitcoin Fixes This - POC v1
 * A satirical chatbot that always has the same answer.
 */

class BitcoinFixesThis {
  constructor() {
    this.resources = [];
    this.sessionHistory = this.loadSessionHistory();
    this.stats = this.loadStats();
    this.isLoading = false;
    this.init();
  }

  /**
   * Initialize the application
   */
  async init() {
    try {
      await this.loadResources();
      this.bindEvents();
      console.log('Bitcoin Fixes This initialized with', this.resources.length, 'resources');
    } catch (error) {
      console.error('Initialization error:', error);
      this.showError('Failed to load. Please refresh the page.');
    }
  }

  /**
   * Load resources from JSON file
   */
  async loadResources() {
    try {
      const response = await fetch('resources.json');
      if (!response.ok) {
        throw new Error('Failed to fetch resources');
      }
      this.resources = await response.json();

      // Fallback if empty
      if (!this.resources || this.resources.length === 0) {
        this.resources = this.getFallbackResources();
      }
    } catch (error) {
      console.error('Failed to load resources:', error);
      this.resources = this.getFallbackResources();
    }
  }

  /**
   * Fallback resources in case JSON fails to load
   */
  getFallbackResources() {
    return [{
      id: 1,
      title: "Bitcoin.org",
      url: "https://bitcoin.org",
      description: "Learn about Bitcoin from the official website",
      level: "beginner",
      type: "website",
      category: ["basics"]
    }];
  }

  /**
   * Bind event listeners
   */
  bindEvents() {
    const form = document.getElementById('questionForm');
    const shareBtn = document.getElementById('shareBtn');
    const againBtn = document.getElementById('againBtn');
    const statsLink = document.getElementById('statsLink');

    form.addEventListener('submit', (e) => this.handleSubmit(e));
    shareBtn.addEventListener('click', () => this.handleShare());
    againBtn.addEventListener('click', () => this.handleAskAgain());
    statsLink.addEventListener('click', (e) => this.handleStats(e));

    // Easter egg: Konami code
    this.bindKonamiCode();
  }

  /**
   * Handle form submission
   */
  handleSubmit(event) {
    event.preventDefault();

    if (this.isLoading) return;

    const input = document.getElementById('questionInput');
    const question = input.value.trim();

    if (!question) return;

    this.isLoading = true;
    this.showLoading(true);

    // Simulate thinking delay for effect
    setTimeout(() => {
      this.processQuestion(question);
      this.isLoading = false;
      this.showLoading(false);
    }, 500);
  }

  /**
   * Process the question and show response
   */
  processQuestion(question) {
    // Check for easter eggs
    const easterEgg = this.checkEasterEgg(question);

    // Select a resource
    const resource = this.selectResource();

    // Display response
    this.displayResponse(resource, easterEgg);

    // Track stats
    this.updateStats(question);

    // Track event (placeholder for analytics)
    this.trackEvent('question_asked', { hasEasterEgg: !!easterEgg });
  }

  /**
   * Check for easter eggs in the question
   */
  checkEasterEgg(question) {
    const lower = question.toLowerCase();

    const easterEggs = [
      { keywords: ['ethereum', 'eth', 'vitalik'], response: 'Bitcoin fixes this... especially Ethereum. 🔥' },
      { keywords: ['fiat', 'dollar', 'usd', 'fed'], response: 'Bitcoin fixes this... and you already know why. 💵→🗑️' },
      { keywords: ['gold'], response: 'Bitcoin fixes this... better than gold. ⚡ > 🪙' },
      { keywords: ['bank', 'banks'], response: 'Bitcoin fixes this... be your own bank. 🏦❌' },
      { keywords: ['inflation'], response: 'Bitcoin fixes this... 21 million. Forever. 📈' },
      { keywords: ['government', 'politicians'], response: 'Bitcoin fixes this... no rulers, just rules. 🚫👔' },
      { keywords: ['trust'], response: 'Bitcoin fixes this... don\'t trust, verify. ✅' },
      { keywords: ['altcoin', 'shitcoin'], response: 'Bitcoin fixes this... there is no second best. 👑' },
    ];

    for (const egg of easterEggs) {
      if (egg.keywords.some(keyword => lower.includes(keyword))) {
        return egg.response;
      }
    }

    return null;
  }

  /**
   * Select a random resource (avoiding recent repeats)
   */
  selectResource() {
    if (this.resources.length === 0) {
      return this.getFallbackResources()[0];
    }

    // Filter out recently shown resources
    const recentIds = this.sessionHistory.recentResources || [];
    const availableResources = this.resources.filter(r => !recentIds.includes(r.id));

    // If all have been shown, reset
    const pool = availableResources.length > 0 ? availableResources : this.resources;

    // Random selection
    const resource = pool[Math.floor(Math.random() * pool.length)];

    // Update history
    this.sessionHistory.recentResources = this.sessionHistory.recentResources || [];
    this.sessionHistory.recentResources.push(resource.id);

    // Keep only last 10
    if (this.sessionHistory.recentResources.length > 10) {
      this.sessionHistory.recentResources.shift();
    }

    this.saveSessionHistory();

    return resource;
  }

  /**
   * Display the response
   */
  displayResponse(resource, easterEgg = null) {
    const responseDiv = document.getElementById('response');
    const answerP = responseDiv.querySelector('.answer');
    const resourceDiv = document.getElementById('resource');

    // Update answer text (with easter egg if applicable)
    answerP.textContent = easterEgg || 'Bitcoin fixes this.';

    // Build resource HTML
    const categoryTags = (resource.category || [])
      .map(cat => `<span class="resource-tag">${cat}</span>`)
      .join('');

    resourceDiv.innerHTML = `
      <h3>${this.escapeHtml(resource.title)}</h3>
      <p>${this.escapeHtml(resource.description)}</p>
      <a href="${this.escapeHtml(resource.url)}"
         target="_blank"
         rel="noopener noreferrer"
         class="resource-link">
        Learn More →
      </a>
      <div class="resource-meta">
        ${categoryTags}
        ${resource.level ? `<span class="resource-tag">${resource.level}</span>` : ''}
        ${resource.type ? `<span class="resource-tag">${resource.type}</span>` : ''}
      </div>
    `;

    // Show response
    responseDiv.classList.remove('hidden');

    // Scroll to response
    responseDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /**
   * Handle share button click
   */
  handleShare() {
    const text = 'Bitcoin fixes this.';
    const url = window.location.href;

    // Try native share API first
    if (navigator.share) {
      navigator.share({
        title: 'Bitcoin Fixes This',
        text: text,
        url: url
      }).catch(err => console.log('Share cancelled', err));
    } else {
      // Fallback: copy to clipboard
      this.copyToClipboard(url);
      this.showToast('Link copied to clipboard!');
    }

    this.trackEvent('share_clicked');
  }

  /**
   * Handle "Ask Again" button
   */
  handleAskAgain() {
    const input = document.getElementById('questionInput');
    const responseDiv = document.getElementById('response');

    // Clear input and hide response
    input.value = '';
    responseDiv.classList.add('hidden');

    // Focus input
    input.focus();
  }

  /**
   * Handle stats link click
   */
  handleStats(event) {
    event.preventDefault();
    const stats = this.loadStats();
    alert(`Your Stats:\n\nQuestions Asked: ${stats.totalQuestions}\nResources Viewed: ${stats.resourcesViewed}\nEaster Eggs Found: ${stats.easterEggsFound}\n\nKeep exploring!`);
  }

  /**
   * Update user statistics
   */
  updateStats(question) {
    this.stats.totalQuestions = (this.stats.totalQuestions || 0) + 1;
    this.stats.resourcesViewed = (this.stats.resourcesViewed || 0) + 1;

    if (this.checkEasterEgg(question)) {
      this.stats.easterEggsFound = (this.stats.easterEggsFound || 0) + 1;
    }

    this.saveStats();
  }

  /**
   * Load session history from localStorage
   */
  loadSessionHistory() {
    try {
      const stored = localStorage.getItem('btcFixesThis_history');
      return stored ? JSON.parse(stored) : { recentResources: [] };
    } catch {
      return { recentResources: [] };
    }
  }

  /**
   * Save session history to localStorage
   */
  saveSessionHistory() {
    try {
      localStorage.setItem('btcFixesThis_history', JSON.stringify(this.sessionHistory));
    } catch (error) {
      console.error('Failed to save history:', error);
    }
  }

  /**
   * Load stats from localStorage
   */
  loadStats() {
    try {
      const stored = localStorage.getItem('btcFixesThis_stats');
      return stored ? JSON.parse(stored) : {
        totalQuestions: 0,
        resourcesViewed: 0,
        easterEggsFound: 0
      };
    } catch {
      return { totalQuestions: 0, resourcesViewed: 0, easterEggsFound: 0 };
    }
  }

  /**
   * Save stats to localStorage
   */
  saveStats() {
    try {
      localStorage.setItem('btcFixesThis_stats', JSON.stringify(this.stats));
    } catch (error) {
      console.error('Failed to save stats:', error);
    }
  }

  /**
   * Show/hide loading state
   */
  showLoading(isLoading) {
    const form = document.getElementById('questionForm');
    if (isLoading) {
      form.classList.add('loading');
    } else {
      form.classList.remove('loading');
    }
  }

  /**
   * Show error message
   */
  showError(message) {
    alert(message);
  }

  /**
   * Show toast notification
   */
  showToast(message) {
    // Simple toast implementation
    const toast = document.createElement('div');
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      bottom: 2rem;
      left: 50%;
      transform: translateX(-50%);
      background: #4caf50;
      color: white;
      padding: 1rem 2rem;
      border-radius: 4px;
      z-index: 1000;
      animation: fadeIn 0.3s ease-in;
    `;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'fadeOut 0.3s ease-out';
      setTimeout(() => toast.remove(), 300);
    }, 2000);
  }

  /**
   * Copy text to clipboard
   */
  copyToClipboard(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  }

  /**
   * Escape HTML to prevent XSS
   */
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Track events (placeholder for analytics)
   */
  trackEvent(eventName, properties = {}) {
    // In production, this would send to Plausible or similar
    console.log('Event:', eventName, properties);
  }

  /**
   * Konami code easter egg
   */
  bindKonamiCode() {
    const code = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let position = 0;

    document.addEventListener('keydown', (e) => {
      if (e.key === code[position]) {
        position++;
        if (position === code.length) {
          this.activateKonamiEasterEgg();
          position = 0;
        }
      } else {
        position = 0;
      }
    });
  }

  /**
   * Activate Konami code easter egg
   */
  activateKonamiEasterEgg() {
    document.body.style.animation = 'rainbow 2s infinite';
    const style = document.createElement('style');
    style.textContent = `
      @keyframes rainbow {
        0% { filter: hue-rotate(0deg); }
        100% { filter: hue-rotate(360deg); }
      }
    `;
    document.head.appendChild(style);
    this.showToast('🎉 Konami Code Activated! Bitcoin still fixes this. 🚀');

    setTimeout(() => {
      document.body.style.animation = '';
    }, 6000);
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.bitcoinFixesThis = new BitcoinFixesThis();
  });
} else {
  window.bitcoinFixesThis = new BitcoinFixesThis();
}
