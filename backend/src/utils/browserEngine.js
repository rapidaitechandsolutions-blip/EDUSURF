import puppeteer from 'puppeteer';
import { BrowserStreamer } from './browserStreamer.js';
import { extractPageContent } from './extractor.js';
import { generateResearchPlan, synthesizeResearch } from './groqClient.js';

/**
 * Main browser automation engine
 */
export class BrowserEngine {
  constructor(wss, sessionId) {
    this.wss = wss;
    this.sessionId = sessionId;
    this.browser = null;
    this.page = null;
    this.streamer = new BrowserStreamer(wss, sessionId);
    this.webPages = [];
    this.browserLogs = [];
    this.screenshots = [];
    this.isPageClosed = true; 
  }

  /**
   * Initialize browser
   */
  async init() {
    try {
      this.streamer.log('Initializing browser...');
      this.browser = await puppeteer.launch({
        headless: 'new',
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--disable-gpu',
          '--window-size=1280,720'
        ]
      });

      this.page = await this.browser.newPage();
      this.isPageClosed = false;

      // Set a realistic User-Agent to avoid simple bot detection
      await this.page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

      this.page.on('close', () => {
        this.isPageClosed = true;
        this.streamer.log('Browser tab closed');
      });

      await this.page.setViewport({ width: 1280, height: 720 });
      this.streamer.startFrameStream(this.page, 2); 
      this.streamer.log('Browser initialized');
      return true;
    } catch (error) {
      this.streamer.error('Failed to initialize browser', error);
      throw error;
    }
  }

  /**
   * Execute research based on user prompt with timeout and error handling
   */
  async executeResearch(prompt, notebookId, entryId) {
    const researchTimeout = 5 * 60 * 1000; 
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Research session timeout (5 minutes)')), researchTimeout)
    );

    try {
      this.streamer.log(`Starting research for: "${prompt}"`);

      // Step 1: Generate research plan
      this.streamer.log('Generating research plan with AI...');
      const plan = await generateResearchPlan(prompt);
      this.streamer.log(`Plan generated: ${plan.actions?.length || 0} actions`);

      // Step 2: Execute browsing plan with timeout
      try {
        await Promise.race([
          (async () => {
            for (const action of plan.actions || []) {
              if (this.isPageClosed) {
                this.streamer.log('Page was closed unexpectedly. Ending research.');
                break;
              }
              await this.executeAction(action);
            }
          })(),
          timeoutPromise
        ]);
      } catch (error) {
        if (error.message === 'Research session timeout (5 minutes)') {
          this.streamer.log('Research session timed out. Wrapping up...');
        } else {
          this.streamer.error('Error during browsing', error);
        }
      }

      // Step 3: Synthesize results
      this.streamer.log('Synthesizing research findings...');
      const contentToSynthesize = this.webPages.length > 0 ? this.webPages : [];
      
      // Fallback if no pages were successfully visited
      if (contentToSynthesize.length === 0) {
         this.streamer.log('No content extracted. Attempting fallback synthesis...');
      }

      const aiResponse = await synthesizeResearch(prompt, null, contentToSynthesize);

      // Step 4: Final screenshot
      let finalScreenshot = null;
      if (!this.isPageClosed && this.page) {
        try {
          finalScreenshot = await Promise.race([
            this.page.screenshot({ encoding: 'base64' }),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 3000))
          ]);
        } catch (error) {
           // Ignore
        }
      }
      if (finalScreenshot) this.screenshots.push(finalScreenshot);

      const completionData = {
        web_pages: this.webPages,
        browser_logs: this.browserLogs,
        screenshots: this.screenshots,
        ai_response: aiResponse
      };

      this.streamer.complete(completionData);

      return {
        webPages: this.webPages,
        browserLogs: this.browserLogs,
        screenshots: this.screenshots,
        aiResponse
      };
    } catch (error) {
      this.streamer.error('Research execution failed', error);
      throw error;
    } finally {
      await this.cleanup();
    }
  }

  async executeAction(action) {
    if (this.isPageClosed) return;
    try {
      const { type, query, url, focus } = action;
      switch (type) {
        case 'search': await this.performSearch(query); break;
        case 'visit': await this.visitPage(url); break;
        case 'extract': await this.extractCurrentPage(focus); break;
        case 'scroll': await this.scrollPage(); break;
        default: this.streamer.log(`Unknown action type: ${type}`);
      }
    } catch (error) {
      this.streamer.log(`Action '${action.type}' skipped: ${error.message}`);
    }
  }

  /**
   * UPDATED: performSearch now visits top 3 results instead of just the first one
   * This adds redundancy if the first site blocks the bot.
   */
  async performSearch(query) {
    if (this.isPageClosed) return;
    try {
      this.streamer.log(`Searching for: "${query}"`);
      this.streamer.action('search', { query });
      
      const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
      await this.page.goto(searchUrl, { waitUntil: 'networkidle2', timeout: 30000 });
      await this.delay(2000);

      // Extract top 3 result links
      const links = await this.page.evaluate(() => {
        // Selector for standard Google search results
        const anchors = Array.from(document.querySelectorAll('a'));
        return anchors
          .filter(a => {
            const h3 = a.querySelector('h3');
            return h3 && a.href && !a.href.includes('google.com');
          })
          .slice(0, 3)
          .map(a => a.href);
      });

      if (links.length === 0) {
        this.streamer.log('No valid search results found.');
        return;
      }

      this.streamer.log(`Found ${links.length} results. Visiting top 3...`);

      // Visit each link sequentially
      for (const link of links) {
        if (this.isPageClosed) break;
        try {
          await this.visitPage(link);
        } catch (error) {
          this.streamer.log(`Failed to visit ${link}, trying next...`);
        }
      }
      
    } catch (error) {
      throw new Error(`Search failed: ${error.message}`);
    }
  }

  async visitPage(url) {
    if (this.isPageClosed) return;
    try {
      this.streamer.log(`Navigating to: ${url}`);
      this.streamer.action('navigate', { url });
      await this.page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
      await this.delay(2000);
      await this.extractCurrentPage();
    } catch (error) {
      throw new Error(`Navigation failed: ${error.message}`);
    }
  }

  async extractCurrentPage(focus = null) {
    if (this.isPageClosed) return;
    try {
      this.streamer.log('Extracting page content...');
      this.streamer.action('extract', { focus });
      const url = this.page.url();
      const extracted = await extractPageContent(this.page);
      let screenshot = null;
      try {
         screenshot = await Promise.race([
          this.page.screenshot({ encoding: 'base64' }),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 5000))
        ]);
      } catch (e) {}

      const webPage = {
        url,
        title: extracted.title,
        content: extracted.content,
        metadata: extracted.metadata,
        screenshot
      };
      this.webPages.push(webPage);
      if (screenshot) this.screenshots.push(screenshot);
      this.browserLogs.push({
        action: 'extract',
        message: `Extracted content from ${url}`,
        metadata: { url, title: extracted.title }
      });
      this.streamer.log(`Extracted: ${extracted.title}`);
    } catch (error) {
      throw new Error(`Extraction failed: ${error.message}`);
    }
  }

  async scrollPage() {
    if (this.isPageClosed) return;
    try {
      this.streamer.log('Scrolling page...');
      this.streamer.action('scroll');
      await this.page.evaluate(() => { window.scrollBy(0, window.innerHeight); });
      await this.delay(1000);
    } catch (error) {}
  }

  delay(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

  async cleanup() {
    const cleanupTimeout = 10000;
    try {
      this.streamer.stopFrameStream();
      await Promise.race([
        (async () => {
          if (this.page && !this.isPageClosed) { try { await this.page.close(); } catch (e) {} }
          if (this.browser) { try { await this.browser.close(); } catch (e) {} }
        })(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Cleanup timeout')), cleanupTimeout))
      ]);
      this.streamer.log('Browser closed');
    } catch (error) {
      try { if (this.browser) this.browser.close().catch(() => {}); } catch (e) {}
    }
  }
}