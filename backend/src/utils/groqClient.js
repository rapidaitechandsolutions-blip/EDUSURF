import Groq from 'groq-sdk';

// Lazy-load Groq client to ensure env vars are loaded
let groq = null;

function getGroqClient() {
  if (!groq) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error('GROQ_API_KEY environment variable is not set');
    }
    groq = new Groq({
      apiKey: apiKey
    });
  }
  return groq;
}

/**
 * Generate a research plan from user prompt
 */
export async function generateResearchPlan(prompt) {
  const models = ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'mixtral-8x22b-instruct'];
  const client = getGroqClient();
  
  for (const model of models) {
    try {
      const completion = await client.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: `You are an expert research assistant. Given a user's research prompt, create a detailed plan for web browsing and information gathering. 
            
            Return a JSON object with this structure:
            {
              "searchQueries": ["query1", "query2", ...],
              "websites": ["url1", "url2", ...],
              "actions": [
                {"type": "search", "query": "..."},
                {"type": "visit", "url": "..."},
                {"type": "extract", "focus": "..."}
              ],
              "expectedOutcomes": ["outcome1", "outcome2", ...]
            }
            
            Strategies:
            1. If the query implies looking for jobs, products, or news, generate multiple distinct "search" actions or specific "visit" actions to official aggregators.
            2. Do not rely on a single source; ensure redundancy in the plan.`
          },
          { role: 'user', content: prompt }
        ],
        model: model,
        temperature: 0.7,
        response_format: { type: 'json_object' }
      });

      return JSON.parse(completion.choices[0].message.content);
    } catch (error) {
      if (models.indexOf(model) === models.length - 1) {
        console.error('Groq research plan error:', error);
        throw new Error('Failed to generate research plan: All models failed');
      }
    }
  }
}

/**
 * Synthesize extracted content into research summary
 */
export async function synthesizeResearch(prompt, extractedContent, webPages) {
  const models = ['llama-3.3-70b-versatile', 'mixtral-8x22b-instruct', 'llama-3.1-8b-instant'];
  
  // Safe mapping of web pages
  const pagesSummary = (webPages || []).map(page => ({
    url: page.url,
    title: page.title,
    content: page.content?.substring(0, 5000) || '' 
  }));

  const client = getGroqClient();
  
  for (const model of models) {
    try {
      const completion = await client.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: `You are a senior technical researcher. Your goal is to synthesize information from multiple web sources into a highly detailed, academic-grade research report.

            IMPORTANT: Return valid JSON.
            
            Structure:
            {
              "summary": "Markdown string. This MUST be structured with clear Heading and Subheadings. Use '##' for main sections and '###' for subsections. CRITICAL: Add double newlines (\\n\\n) after every heading to ensure space between the heading and the text.",
              "insights": ["Detailed insight 1", "Detailed insight 2", ...],
              "keyFindings": ["Specific factual finding 1", "Specific factual finding 2", ...],
              "references": ["url1", "url2", ...]
            }
            
            Requirements:
            1. The "summary" field must be a SINGLE STRING containing the full report.
            2. Use '## Heading' format for titles. 
            3. Ensure every heading is followed by a blank line before the paragraph starts.
            4. Ensure the content is elaborate (minimum 400 words).`
          },
          {
            role: 'user',
            content: `Original prompt: ${prompt}\n\nExtracted content from ${pagesSummary.length} pages:\n${JSON.stringify(pagesSummary, null, 2)}\n\nPlease synthesize this into a structured research report with headings, subheadings, and proper spacing.`
          }
        ],
        model: model,
        temperature: 0.5,
        response_format: { type: 'json_object' }
      });

      const result = JSON.parse(completion.choices[0].message.content);
      return { ...result, rawResponse: completion.choices[0].message.content };
    } catch (error) {
      console.warn(`Groq synthesis warning for model ${model}:`, error.message);
      if (models.indexOf(model) === models.length - 1) {
        console.error('Groq synthesis error:', error);
        throw new Error('Failed to synthesize research: All models failed');
      }
    }
  }
}

/**
 * Generate quick insights from a single page
 */
export async function generateQuickInsights(content, url) {
  try {
    const client = getGroqClient();
    const completion = await client.chat.completions.create({
      messages: [
        { role: 'system', content: 'You are a content analyzer. Extract key insights from web content.' },
        { role: 'user', content: `Analyze this content from ${url}:\n\n${content.substring(0, 3000)}` }
      ],
      model: 'llama-3.1-8b-instant',
      temperature: 0.3
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error('Groq insights error:', error);
    return 'Unable to generate insights';
  }
}

/**
 * Generic chat completion wrapper
 */
export async function chatCompletion(messages, temperature = 0.6) {
  const models = ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'mixtral-8x22b-instruct'];
  const client = getGroqClient();

  const systemPrefix = {
    role: 'system',
    content: `You are a helpful assistant for learners and professionals. When answering, return a JSON object with keys:
{
  "answer": "...", // the assistant's reply as a string
  "sources": [{"title": "...", "url": "..."}, ...] // optional
}

If you cannot provide sources, return an empty array for sources. Be concise, actionable, and include 2-3 next steps when relevant.`
  };

  const payloadMessages = (messages && messages.length && messages[0].role === 'system')
    ? messages
    : [systemPrefix, ...(messages || [])];

  for (const model of models) {
    try {
      const completion = await client.chat.completions.create({
        messages: payloadMessages,
        model: model,
        temperature,
        response_format: { type: 'json_object' }
      });

      const content = completion.choices[0].message.content;
      const parsed = typeof content === 'string' ? JSON.parse(content) : content;
      return parsed;
    } catch (error) {
      if (models.indexOf(model) === models.length - 1) throw error;
    }
  }
}