/**
 * Extract readable text and metadata from a page
 */
export async function extractPageContent(page) {
  try {
    // Extract main content
    const content = await page.evaluate(() => {
      // Remove script and style elements
      const scripts = document.querySelectorAll('script, style, nav, header, footer, aside');
      scripts.forEach(el => el.remove());

      // Get main content
      const main = document.querySelector('main') || 
                   document.querySelector('article') || 
                   document.querySelector('[role="main"]') ||
                   document.body;

      return {
        title: document.title,
        text: main.innerText || main.textContent || '',
        html: main.innerHTML.substring(0, 50000), // Limit HTML size
        links: Array.from(document.querySelectorAll('a[href]')).map(a => ({
          text: a.innerText,
          href: a.href
        })).slice(0, 50), // Limit links
        images: Array.from(document.querySelectorAll('img[src]')).map(img => ({
          alt: img.alt,
          src: img.src
        })).slice(0, 20) // Limit images
      };
    });

    // Extract metadata
    const metadata = await page.evaluate(() => {
      const meta = {};
      document.querySelectorAll('meta').forEach(tag => {
        const name = tag.getAttribute('name') || tag.getAttribute('property');
        const content = tag.getAttribute('content');
        if (name && content) {
          meta[name] = content;
        }
      });
      return {
        description: meta.description || meta['og:description'] || '',
        keywords: meta.keywords ? meta.keywords.split(',').map(k => k.trim()) : [],
        author: meta.author || meta['article:author'] || ''
      };
    });

    return {
      title: content.title,
      content: content.text.substring(0, 50000), // Limit text size
      metadata,
      links: content.links,
      images: content.images
    };
  } catch (error) {
    console.error('Extraction error:', error);
    return {
      title: await page.title(),
      content: '',
      metadata: {},
      links: [],
      images: []
    };
  }
}

/**
 * Clean and normalize extracted text
 */
export function cleanText(text) {
  return text
    .replace(/\s+/g, ' ')
    .replace(/\n\s*\n/g, '\n\n')
    .trim();
}

