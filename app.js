// app.js
// Application controller for the Social Media Feed Parser Dashboard

// Check if we are running in a browser context. If so, bind objects
const mockData = typeof window !== 'undefined' ? { MOCK_RAW_FEEDS, PREPOPULATED_POSTS } : require('./mockData.js');
const parserEngine = typeof window !== 'undefined' ? FeedParser : require('./parser.js');

class FeedApp {
  constructor() {
    this.feedPosts = [...mockData.PREPOPULATED_POSTS];
    this.feedSources = this.loadFeedSources();
    this.activeTab = 'feed';
    this.activePlatformFilter = 'all';
    this.searchQuery = '';
    this.customRules = {
      itemSelector: 'item',
      titleSelector: 'title',
      linkSelector: 'link',
      contentSelector: 'description',
      authorSelector: 'dc\\:creator',
      dateSelector: 'pubDate',
      imageSelector: 'thumbnail'
    };
    
    // Bind DOM Elements
    this.dom = {
      navItems: document.querySelectorAll('.nav-item'),
      tabContents: document.querySelectorAll('.tab-content'),
      postsGrid: document.getElementById('postsGrid'),
      platformFilters: document.getElementById('platformFilters'),
      searchInput: document.getElementById('searchInput'),
      
      // Stats
      statTotalPosts: document.getElementById('statTotalPosts'),
      statActiveFeeds: document.getElementById('statActiveFeeds'),
      statParserSpeed: document.getElementById('statParserSpeed'),
      
      // Feed Sources Manager
      feedSourcesList: document.getElementById('feedSourcesList'),
      addFeedForm: document.getElementById('addFeedForm'),
      feedNameInput: document.getElementById('feedName'),
      feedUrlInput: document.getElementById('feedUrl'),
      feedTypeInput: document.getElementById('feedType'),
      
      // Debugger Playground
      debuggerTypeSelect: document.getElementById('debuggerType'),
      debuggerRawTextarea: document.getElementById('debuggerRawInput'),
      debuggerConsoleLogs: document.getElementById('debuggerConsole'),
      debuggerAstOutput: document.getElementById('debuggerAst'),
      debuggerPresetsContainer: document.getElementById('debuggerPresets'),
      btnRunDebugger: document.getElementById('btnRunDebugger'),
      btnCustomRulesConfig: document.getElementById('btnCustomRulesConfig'),
      customRulesConfigContainer: document.getElementById('customRulesConfig'),
      
      // Modal
      modalOverlay: document.getElementById('postModal'),
      modalCloseBtn: document.getElementById('closeModal'),
      modalHeroImage: document.getElementById('modalHeroImage'),
      modalBody: document.getElementById('modalBody'),
      
      // Analytics
      analyticsBarChart: document.getElementById('analyticsBarChart'),
      posSentiment: document.getElementById('posSentiment'),
      neuSentiment: document.getElementById('neuSentiment'),
      negSentiment: document.getElementById('negSentiment'),
      tagsCloud: document.getElementById('tagsCloud')
    };
  }

  init() {
    this.bindEvents();
    this.loadDefaultSourcesIfEmpty();
    this.renderFeedSources();
    this.renderPosts();
    this.setupDebuggerPresets();
    this.refreshStats();
    
    // Fetch user-defined feeds asynchronously on load
    this.fetchAllUserFeeds();
  }

  loadFeedSources() {
    const saved = localStorage.getItem('social_feed_sources');
    return saved ? JSON.parse(saved) : [];
  }

  saveFeedSources() {
    localStorage.setItem('social_feed_sources', JSON.stringify(this.feedSources));
  }

  loadDefaultSourcesIfEmpty() {
    if (this.feedSources.length === 0) {
      this.feedSources = [
        {
          id: 'def_1',
          name: 'Reddit Technology Feed',
          url: 'https://www.reddit.com/r/technology/.rss',
          type: 'rss'
        },
        {
          id: 'def_2',
          name: 'MKBHD YouTube Feed',
          url: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCyWqMod6XJc-v8tli55XgQA',
          type: 'atom'
        }
      ];
      this.saveFeedSources();
    }
  }

  bindEvents() {
    // Tab switching
    this.dom.navItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const tabId = item.getAttribute('data-tab');
        this.switchTab(tabId);
      });
    });

    // Platform filters
    this.dom.platformFilters.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      
      this.dom.platformFilters.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      this.activePlatformFilter = btn.getAttribute('data-platform');
      this.renderPosts();
    });

    // Searching
    this.dom.searchInput.addEventListener('input', (e) => {
      this.searchQuery = e.target.value.toLowerCase();
      this.renderPosts();
    });

    // Feed Source form submission
    this.dom.addFeedForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = this.dom.feedNameInput.value.trim();
      const url = this.dom.feedUrlInput.value.trim();
      const type = this.dom.feedTypeInput.value;
      
      if (!name || !url) return;
      
      const newSource = {
        id: `src_${Date.now()}`,
        name,
        url,
        type
      };
      
      this.feedSources.push(newSource);
      this.saveFeedSources();
      this.renderFeedSources();
      this.refreshStats();
      
      this.dom.feedNameInput.value = '';
      this.dom.feedUrlInput.value = '';
      
      // Trigger background parse for this feed
      this.fetchAndParseSource(newSource);
    });

    // Run Debugger
    this.dom.btnRunDebugger.addEventListener('click', () => {
      this.runDebugger();
    });

    // Toggle custom rules container in debugger
    this.dom.debuggerTypeSelect.addEventListener('change', (e) => {
      if (e.target.value === 'custom') {
        this.dom.customRulesConfigContainer.classList.remove('hidden');
      } else {
        this.dom.customRulesConfigContainer.classList.add('hidden');
      }
    });

    // Modal close
    this.dom.modalCloseBtn.addEventListener('click', () => {
      this.dom.modalOverlay.classList.remove('active');
    });

    this.dom.modalOverlay.addEventListener('click', (e) => {
      if (e.target === this.dom.modalOverlay) {
        this.dom.modalOverlay.classList.remove('active');
      }
    });
  }

  switchTab(tabId) {
    this.activeTab = tabId;
    
    // Update nav classes
    this.dom.navItems.forEach(item => {
      if (item.getAttribute('data-tab') === tabId) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
    
    // Update tab view visibility
    this.dom.tabContents.forEach(content => {
      if (content.id === `${tabId}Tab`) {
        content.classList.add('active');
      } else {
        content.classList.remove('active');
      }
    });
    
    if (tabId === 'analytics') {
      this.renderAnalytics();
    }
  }

  /**
   * Stats updater
   */
  refreshStats() {
    this.dom.statTotalPosts.textContent = this.feedPosts.length;
    this.dom.statActiveFeeds.textContent = this.feedSources.length;
    
    // Mock parsing speed between 0.2ms and 1.8ms per post
    const baseSpeed = (0.2 + (Math.random() * 0.5)).toFixed(2);
    this.dom.statParserSpeed.textContent = `${baseSpeed} ms/p`;
  }

  /**
   * Unified Feed Grid Renderer
   */
  renderPosts() {
    this.dom.postsGrid.innerHTML = '';
    
    let filtered = this.feedPosts.filter(post => {
      const matchesPlatform = this.activePlatformFilter === 'all' || post.platform === this.activePlatformFilter;
      const matchesSearch = !this.searchQuery || 
                            post.content.toLowerCase().includes(this.searchQuery) ||
                            post.authorName.toLowerCase().includes(this.searchQuery) ||
                            post.authorHandle.toLowerCase().includes(this.searchQuery) ||
                            (post.tags && post.tags.some(t => t.toLowerCase().includes(this.searchQuery)));
      
      return matchesPlatform && matchesSearch;
    });

    // Sort by Date Descending
    filtered.sort((a, b) => new Date(b.publishedDate) - new Date(a.publishedDate));

    if (filtered.length === 0) {
      this.dom.postsGrid.innerHTML = `
        <div class="panel-card" style="grid-column: 1 / -1; text-align: center; padding: 4rem;">
          <svg style="width: 48px; height: 48px; stroke: var(--text-muted); stroke-width: 1.5; fill: none; margin-bottom: 1rem;" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <h3 style="margin-bottom: 0.5rem; font-family: 'Outfit';">No Posts Found</h3>
          <p style="color: var(--text-muted); font-size: 0.9rem;">Try adjusting filters or importing more feeds.</p>
        </div>
      `;
      return;
    }

    filtered.forEach(post => {
      const card = document.createElement('div');
      card.className = `post-card ${post.platform}`;
      
      // Platform Specific Icon selection
      let platformIcon = '';
      if (post.platform === 'twitter') {
        platformIcon = `<svg viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`;
      } else if (post.platform === 'reddit') {
        platformIcon = `<svg viewBox="0 0 24 24"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504l-.04-.268c-.015-.09-.015-.224-.015-.357 0-1.163.939-2.107 2.1-2.107h2.232c1.16 0 2.1.944 2.1 2.107 0 .133 0 .267-.015.357l-.04.268C19.135 20.197 22 16.441 22 12.017 22 6.484 17.522 2 12 2zm3.3 12.6c0 .77-.63 1.4-1.4 1.4-.77 0-1.4-.63-1.4-1.4s.63-1.4 1.4-1.4c.77 0 1.4.63 1.4 1.4zm-6.6 0c0 .77-.63 1.4-1.4 1.4-.77 0-1.4-.63-1.4-1.4s.63-1.4 1.4-1.4c.77 0 1.4.63 1.4 1.4zm3.3-3.3c-.63 0-1.14-.51-1.14-1.14 0-.63.51-1.14 1.14-1.14.63 0 1.14.51 1.14 1.14 0 .63-.51 1.14-1.14 1.14z"/></svg>`;
      } else if (post.platform === 'youtube') {
        platformIcon = `<svg viewBox="0 0 24 24"><path d="M23.498 6.163a3.003 3.003 0 0 0-2.11-2.11C19.517 3.545 12 3.545 12 3.545s-7.517 0-9.388.507a3.003 3.003 0 0 0-2.11 2.11C0 8.033 0 12 0 12s0 3.967.502 5.837a3.003 3.003 0 0 0 2.11 2.11C4.483 20.455 12 20.455 12 20.455s7.517 0 9.388-.507a3.003 3.003 0 0 0 2.11-2.11C24 15.967 24 12 24 12s0-3.967-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>`;
      } else if (post.platform === 'instagram') {
        platformIcon = `<svg viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>`;
      } else if (post.platform === 'mastodon') {
        platformIcon = `<svg viewBox="0 0 24 24"><path d="M23.268 5.313c-.35-2.578-2.617-4.61-5.304-4.96C14.99.03 12.012 0 12.012 0S9.043.03 6.07.353C3.383.704 1.117 2.736.766 5.313.372 8.2.33 11.026.33 11.026s.04 2.827.435 5.713c.35 2.578 2.617 4.61 5.304 4.96 2.973.322 5.943.353 5.943.353s2.97-.03 5.943-.353c2.687-.35 4.954-2.582 5.304-5.96.395-2.887.435-5.713.435-5.713s-.04-2.826-.435-5.713zm-5.617 11.758h-2.28v-5.604c0-1.428-.597-2.152-1.787-2.152-1.317 0-1.977.85-1.977 2.528v3.082H9.362V9.843c0-1.678-.66-2.528-1.978-2.528-1.19 0-1.787.724-1.787 2.152v5.604H3.32V8.913c0-1.428.364-2.57 1.09-3.427.75-.858 1.737-1.298 2.966-1.298 1.423 0 2.502.548 3.218 1.637l.635 1.073.635-1.073c.717-1.09 1.796-1.637 3.22-1.637 1.23 0 2.217.44 2.966 1.298.727.857 1.09 2 1.09 3.427v7.915z"/></svg>`;
      } else {
        platformIcon = `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/></svg>`;
      }

      // Verification Badge (Twitter, YouTube MKBHD, etc.)
      const verifiedBadge = post.verified 
        ? `<svg class="verified-icon" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>`
        : '';

      // Handle media content preview
      const mediaHtml = post.mediaUrl 
        ? `<div class="post-media"><img src="${post.mediaUrl}" alt="Post media preview" loading="lazy"></div>`
        : '';

      // Date formatter
      const dateText = this.formatRelativeTime(post.publishedDate);

      card.innerHTML = `
        <div class="card-header">
          <div class="author-info">
            <img class="author-pic" src="${post.authorAvatar || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=150&auto=format&fit=crop'}" alt="Avatar">
            <div class="author-details">
              <div class="author-name-row">
                <span class="author-display-name">${post.authorName}</span>
                ${verifiedBadge}
              </div>
              <span class="author-username">@${post.authorHandle}</span>
            </div>
          </div>
          <div class="platform-badge" title="Platform: ${post.platform}">
            ${platformIcon}
          </div>
        </div>
        <div class="card-body">
          <p class="post-text">${post.content}</p>
          ${mediaHtml}
        </div>
        <div class="card-footer">
          <div class="post-metrics">
            <div class="metric" title="Likes">
              <svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
              <span>${this.formatNumber(post.engagement.likes)}</span>
            </div>
            <div class="metric" title="Shares/Retweets">
              <svg viewBox="0 0 24 24"><path d="M17 17h5v-5h-2v1.59l-8.59-8.59L5.41 11H7v2H2v-5h2v1.59L12.59 3.5 21 11.91z"/></svg>
              <span>${this.formatNumber(post.engagement.shares)}</span>
            </div>
            <div class="metric" title="Comments">
              <svg viewBox="0 0 24 24"><path d="M21.99 4c0-1.1-.89-2-1.99-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4-.01-18z"/></svg>
              <span>${this.formatNumber(post.engagement.comments)}</span>
            </div>
          </div>
          <span class="post-date">${dateText}</span>
        </div>
      `;

      card.addEventListener('click', () => {
        this.openPostReaderModal(post);
      });

      this.dom.postsGrid.appendChild(card);
    });
  }

  /**
   * Feed Sources List Renderer
   */
  renderFeedSources() {
    this.dom.feedSourcesList.innerHTML = '';
    
    this.feedSources.forEach(src => {
      const item = document.createElement('div');
      item.className = 'feed-source-item';
      
      item.innerHTML = `
        <div class="feed-source-meta">
          <div class="feed-source-icon ${src.type}">
            ${src.type.toUpperCase()}
          </div>
          <div>
            <div class="feed-source-name">${src.name}</div>
            <div class="feed-source-url">${src.url}</div>
          </div>
        </div>
        <button class="delete-btn" data-id="${src.id}" title="Remove Feed Source">
          <svg viewBox="0 0 24 24">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      `;
      
      item.querySelector('.delete-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        this.deleteFeedSource(src.id);
      });
      
      this.dom.feedSourcesList.appendChild(item);
    });
  }

  deleteFeedSource(id) {
    this.feedSources = this.feedSources.filter(src => src.id !== id);
    this.saveFeedSources();
    this.renderFeedSources();
    this.refreshStats();
  }

  /**
   * Setup interactive debugger presets
   */
  setupDebuggerPresets() {
    this.dom.debuggerPresetsContainer.innerHTML = '';
    
    Object.keys(mockData.MOCK_RAW_FEEDS).forEach(key => {
      const chip = document.createElement('div');
      chip.className = 'preset-chip';
      chip.textContent = key.replace('_', ' ').toUpperCase();
      
      chip.addEventListener('click', () => {
        this.dom.debuggerRawTextarea.value = mockData.MOCK_RAW_FEEDS[key];
        
        // Auto select type in dropdown
        if (key.includes('reddit')) this.dom.debuggerTypeSelect.value = 'rss';
        else if (key.includes('youtube')) this.dom.debuggerTypeSelect.value = 'atom';
        else if (key.includes('json_feed')) this.dom.debuggerTypeSelect.value = 'json_feed';
        else if (key.includes('twitter')) this.dom.debuggerTypeSelect.value = 'twitter';
        else if (key.includes('instagram')) this.dom.debuggerTypeSelect.value = 'instagram';
        
        this.dom.debuggerTypeSelect.dispatchEvent(new Event('change'));
      });
      
      this.dom.debuggerPresetsContainer.appendChild(chip);
    });
    
    // Select first preset by default
    if (this.dom.debuggerPresetsContainer.firstChild) {
      this.dom.debuggerPresetsContainer.firstChild.click();
    }
  }

  /**
   * Visual parser playground engine
   */
  runDebugger() {
    const rawInput = this.dom.debuggerRawTextarea.value;
    const type = this.dom.debuggerTypeSelect.value;
    
    this.dom.debuggerConsoleLogs.innerHTML = '';
    this.dom.debuggerAstOutput.textContent = '';
    
    const writeLog = (msg, cssClass = '') => {
      const el = document.createElement('div');
      el.className = `console-line ${cssClass}`;
      el.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
      this.dom.debuggerConsoleLogs.appendChild(el);
      this.dom.debuggerConsoleLogs.scrollTop = this.dom.debuggerConsoleLogs.scrollHeight;
    };
    
    writeLog("Initiating parse sequence...", "success");
    
    setTimeout(() => {
      let result;
      const startTime = performance.now();
      
      if (type === 'rss') {
        result = parserEngine.parseRSS(rawInput);
      } else if (type === 'atom') {
        result = parserEngine.parseAtom(rawInput);
      } else if (type === 'json_feed') {
        result = parserEngine.parseJSONFeed(rawInput);
      } else if (type === 'twitter') {
        result = parserEngine.parseTwitterJSON(rawInput);
      } else if (type === 'instagram') {
        result = parserEngine.parseInstagramHTML(rawInput);
      } else if (type === 'custom') {
        // Read custom rules inputs
        const rules = {
          itemSelector: document.getElementById('customItemSelector').value || 'item',
          titleSelector: document.getElementById('customTitleSelector').value || 'title',
          linkSelector: document.getElementById('customLinkSelector').value || 'link',
          contentSelector: document.getElementById('customContentSelector').value || 'description',
          authorSelector: document.getElementById('customAuthorSelector').value || 'creator',
          dateSelector: document.getElementById('customDateSelector').value || 'pubDate',
          imageSelector: document.getElementById('customImageSelector').value || 'thumbnail',
          
          itemsPath: document.getElementById('customItemsPath').value || '',
          titlePath: document.getElementById('customTitlePath').value || '',
          linkPath: document.getElementById('customLinkPath').value || '',
          contentPath: document.getElementById('customContentPath').value || '',
          authorPath: document.getElementById('customAuthorPath').value || '',
          datePath: document.getElementById('customDatePath').value || '',
          imagePath: document.getElementById('customImagePath').value || ''
        };
        const format = document.getElementById('customFormat').value;
        result = parserEngine.parseCustomRules(rawInput, rules, format);
      }
      
      const endTime = performance.now();
      const duration = (endTime - startTime).toFixed(3);
      
      if (result) {
        // Append logs
        result.logs.forEach(logLine => {
          if (logLine.includes('[ERROR]')) {
            writeLog(logLine, 'error');
          } else {
            writeLog(logLine);
          }
        });
        
        if (result.success) {
          writeLog(`Parsing complete in ${duration}ms. ${result.posts.length} posts generated.`, 'success');
          
          // Display syntax-colored AST
          this.dom.debuggerAstOutput.textContent = JSON.stringify(result.posts, null, 2);
          
          // Ask if they want to load these posts into feed
          if (confirm(`Successfully parsed ${result.posts.length} items. Would you like to append them to the dashboard feed?`)) {
            // Append and avoid duplicate ids
            result.posts.forEach(p => {
              if (!this.feedPosts.some(oldPost => oldPost.id === p.id)) {
                this.feedPosts.unshift(p);
              }
            });
            this.renderPosts();
            this.refreshStats();
            writeLog("Posts appended to Dashboard successfully.", "success");
          }
        } else {
          writeLog(`Parsing failed: ${result.error || 'Unknown Error'}`, 'error');
        }
      }
    }, 400);
  }

  /**
   * Detail Viewer Overlay
   */
  openPostReaderModal(post) {
    this.dom.modalHeroImage.innerHTML = post.mediaUrl 
      ? `<img src="${post.mediaUrl}" alt="Post cover">` 
      : `<div style="height:100%; display:flex; align-items:center; justify-content:center; background:var(--bg-tertiary); color:var(--text-muted);">
          <svg style="width:48px; height:48px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
         </div>`;

    const platformBadgeStyle = post.platform === 'instagram' ? 'background:var(--color-instagram)' : `background:var(--color-${post.platform})`;

    const tagList = post.tags && post.tags.length > 0 
      ? post.tags.map(t => `<span class="modal-tag">#${t}</span>`).join(' ') 
      : '';

    this.dom.modalBody.innerHTML = `
      <div class="modal-meta-row">
        <div class="author-info">
          <img class="author-pic" src="${post.authorAvatar || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=150&auto=format&fit=crop'}" alt="Avatar">
          <div class="author-details">
            <div class="author-name-row">
              <span class="author-display-name">${post.authorName}</span>
              ${post.verified ? '<svg class="verified-icon" viewBox="0 0 24 24" style="width:14px; height:14px; fill:var(--accent-blue);"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>' : ''}
            </div>
            <span class="author-username">@${post.authorHandle}</span>
          </div>
        </div>
        <div class="platform-badge" style="width:32px; height:32px; font-size:0.9rem; color:#fff; display:flex; align-items:center; justify-content:center; border-radius:50%; ${platformBadgeStyle}">
          ${post.platform.substring(0, 1).toUpperCase()}
        </div>
      </div>
      <div class="modal-text-content">
        ${post.content}
      </div>
      <div class="modal-tags">
        ${tagList}
      </div>
      <div class="modal-actions">
        <div class="post-metrics">
          <div class="metric" style="font-size:0.9rem;">
            <svg style="width:18px; height:18px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
            <span>${this.formatNumber(post.engagement.likes)}</span>
          </div>
          <div class="metric" style="font-size:0.9rem;">
            <svg style="width:18px; height:18px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 17h5v-5h-2v1.59l-8.59-8.59L5.41 11H7v2H2v-5h2v1.59L12.59 3.5 21 11.91z"/></svg>
            <span>${this.formatNumber(post.engagement.shares)}</span>
          </div>
          <div class="metric" style="font-size:0.9rem;">
            <svg style="width:18px; height:18px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.99 4c0-1.1-.89-2-1.99-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4-.01-18z"/></svg>
            <span>${this.formatNumber(post.engagement.comments)}</span>
          </div>
        </div>
        ${post.link ? `<a href="${post.link}" target="_blank" class="btn-secondary" style="text-decoration:none; display:inline-flex; align-items:center; gap:0.5rem;">
          View Source
          <svg style="width:14px; height:14px; fill:none; stroke:currentColor; stroke-width:2;" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/></svg>
         </a>` : ''}
      </div>
    `;

    this.dom.modalOverlay.classList.add('active');
  }

  /**
   * Fetch live feeds using CORS proxy fallbacks
   */
  async fetchAllUserFeeds() {
    this.feedSources.forEach(src => {
      this.fetchAndParseSource(src);
    });
  }

  async fetchAndParseSource(source) {
    // Show a skeleton card or console log
    console.log(`Starting background fetch for source: "${source.name}"`);
    
    // We utilize AllOrigins as a reliable public CORS proxy to fetch real-world feeds client-side
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(source.url)}`;
    
    try {
      const response = await fetch(proxyUrl);
      if (!response.ok) throw new Error("CORS Proxy retrieval failed");
      const dataStr = await response.text();
      
      let result;
      if (source.type === 'rss') {
        result = parserEngine.parseRSS(dataStr);
      } else if (source.type === 'atom') {
        result = parserEngine.parseAtom(dataStr);
      } else if (source.type === 'json_feed') {
        result = parserEngine.parseJSONFeed(dataStr);
      }
      
      if (result && result.success && result.posts.length > 0) {
        console.log(`Successfully parsed ${result.posts.length} posts from ${source.name}`);
        
        // Append feeds. Avoid duplicates.
        result.posts.forEach(p => {
          // Custom override to associate platform colors with source types
          p.platform = source.type;
          p.authorHandle = source.name.replace(/\s+/g, '').toLowerCase().substring(0, 15);
          
          if (!this.feedPosts.some(old => old.id === p.id)) {
            this.feedPosts.unshift(p);
          }
        });
        
        this.renderPosts();
        this.refreshStats();
      }
    } catch (err) {
      console.warn(`Could not load live feed "${source.name}":`, err.message);
      // Fail silently in background. The UI remains loaded with high-quality presets.
    }
  }

  /**
   * Dashboard Analytics Generator
   */
  renderAnalytics() {
    // Calculate counts
    const platformCounts = { twitter: 0, reddit: 0, youtube: 0, instagram: 0, mastodon: 0, rss: 0 };
    let positive = 0, neutral = 0, negative = 0;
    const tagFrequencies = {};
    
    const posWords = ['breakthrough', 'success', 'launch', 'great', 'innovator', 'wizard', 'love', 'clean', 'tactile', 'elegance', 'rapid', 'speed', 'efficient', 'happy'];
    const negWords = ['fail', 'hit', 'dendrite', 'gimmick', 'lost', 'stuck', 'error', 'wrong', 'bad', 'hard'];

    this.feedPosts.forEach(post => {
      // Platform counts
      if (platformCounts[post.platform] !== undefined) {
        platformCounts[post.platform]++;
      }
      
      // Sentiment (Simple heuristic scanner)
      const text = post.content.toLowerCase();
      let score = 0;
      posWords.forEach(w => { if (text.includes(w)) score++; });
      negWords.forEach(w => { if (text.includes(w)) score--; });
      
      if (score > 0) positive++;
      else if (score < 0) negative++;
      else neutral++;
      
      // Tag frequencies
      if (post.tags) {
        post.tags.forEach(t => {
          tagFrequencies[t] = (tagFrequencies[t] || 0) + 1;
        });
      }
    });

    // 1. Draw Platform Distribution Chart
    this.dom.analyticsBarChart.innerHTML = '';
    const maxCount = Math.max(...Object.values(platformCounts), 1);
    
    Object.keys(platformCounts).forEach(plat => {
      const count = platformCounts[plat];
      const pct = ((count / maxCount) * 100).toFixed(0);
      
      const barRow = document.createElement('div');
      barRow.className = 'chart-bar-row';
      
      barRow.innerHTML = `
        <span class="chart-bar-label">${plat}</span>
        <div class="chart-bar-outer">
          <div class="chart-bar-inner ${plat}" style="width: 0%"></div>
        </div>
        <span class="chart-bar-val">${count}</span>
      `;
      
      this.dom.analyticsBarChart.appendChild(barRow);
      
      // Trigger animation frame width expansion
      setTimeout(() => {
        const inner = barRow.querySelector('.chart-bar-inner');
        if (inner) inner.style.width = `${pct}%`;
      }, 50);
    });

    // 2. Draw Sentiment metrics
    const totalSentiment = positive + neutral + negative || 1;
    this.dom.posSentiment.textContent = `${((positive / totalSentiment) * 100).toFixed(0)}%`;
    this.dom.neuSentiment.textContent = `${((neutral / totalSentiment) * 100).toFixed(0)}%`;
    this.dom.negSentiment.textContent = `${((negative / totalSentiment) * 100).toFixed(0)}%`;

    // 3. Draw Tags cloud
    this.dom.tagsCloud.innerHTML = '';
    const sortedTags = Object.entries(tagFrequencies)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12);
      
    if (sortedTags.length === 0) {
      this.dom.tagsCloud.innerHTML = `<span style="color:var(--text-muted); font-size:0.85rem;">No tags extracted yet.</span>`;
    } else {
      sortedTags.forEach(([tag, count]) => {
        const tagEl = document.createElement('span');
        tagEl.className = 'tag-cloud-item';
        tagEl.textContent = `#${tag} (${count})`;
        
        tagEl.addEventListener('click', () => {
          this.switchTab('feed');
          this.dom.searchInput.value = tag;
          this.searchQuery = tag;
          this.renderPosts();
        });
        
        this.dom.tagsCloud.appendChild(tagEl);
      });
    }
  }

  // --- Utility functions ---
  formatRelativeTime(isoString) {
    try {
      const now = new Date();
      const past = new Date(isoString);
      const diffMs = now - past;
      
      if (diffMs < 0) return 'Just now';
      
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);
      
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;
      
      return past.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    } catch (e) {
      return 'Recent';
    }
  }

  formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num;
  }
}

// Instantiate dashboard on DOM content load
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    const app = new FeedApp();
    window.socialFeedApp = app; // globally expose for debugging
    app.init();
  });
}
