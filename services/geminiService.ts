import { GoogleGenAI, Type } from "@google/genai";
import type { Source } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Resolves a redirect URL to its final destination.
 * Uses a fetch request with an AbortController to be efficient.
 * @param url The URL to resolve.
 * @returns The final URL after redirects, or the original URL if resolution fails.
 */
const resolveRedirect = async (url: string): Promise<string> => {
  try {
    // Use a timeout to prevent hanging on slow requests
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000); // 4-second timeout

    const response = await fetch(url, {
      method: 'GET', // GET is more reliable than HEAD for some servers
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    
    // We have the final URL from response.url, so we can abort downloading the body.
    // Note: abort() is not supported on all platforms after a response has started,
    // but it's a good practice for efficiency where supported.
    if (!response.bodyUsed && controller.signal.reason === undefined) {
        controller.abort();
    }
    
    return response.url || url; // Fallback to original if response.url is empty
  } catch (error) {
    console.warn(`Could not resolve redirect for ${url}:`, error);
    // If fetch fails (e.g., CORS, network error, timeout), return the original URL
    return url;
  }
};


export const searchWithGemini = async (query: string): Promise<Source[]> => {
  try {
    // Step 1: Perform the search with Google Search grounding to get sources and context.
    const searchResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: query,
      config: {
        tools: [{googleSearch: {}}],
      },
    });

    const summaryText = searchResponse.text;
    const groundingChunks = searchResponse.candidates?.[0]?.groundingMetadata?.groundingChunks;

    if (!groundingChunks || groundingChunks.length === 0) {
      return []; // No sources found
    }
    
    const sources: Omit<Source, 'snippet'>[] = groundingChunks
      .filter(chunk => chunk.web && chunk.web.uri && chunk.web.title)
      .map(chunk => ({
        title: chunk.web.title || 'Untitled',
        uri: chunk.web.uri!,
      }));
      
    const uniqueSources = Array.from(new Map(sources.map(item => [item.uri, item])).values());

    if (uniqueSources.length === 0) {
        return [];
    }

    // Step 2: Generate per-source snippets using a second, structured call.
    const sourceTitles = uniqueSources.map(s => s.title).join('\n - ');
    const snippetPrompt = `Based on the following context, generate a concise, 30-word summary for each of the provided source titles.

Context:
"${summaryText}"

Source Titles:
 - ${sourceTitles}

Provide your response as a JSON array, where each object has a "title" that exactly matches one of the provided titles, and a "summary" field containing your generated summary. If you cannot generate a summary for a title based on the context, omit it from your response.
`;

    const summarySchema = {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: 'The exact title of the source.'
            },
            summary: {
              type: Type.STRING,
              description: 'A 30-word summary of the source based on the context.'
            },
          },
          required: ['title', 'summary'],
        },
    };

    const snippetResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: snippetPrompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: summarySchema,
        },
    });
    
    let snippetData: {title: string, summary: string}[];
    try {
        snippetData = JSON.parse(snippetResponse.text);
    } catch (e) {
        console.error("Failed to parse JSON for snippets:", e, "Response text:", snippetResponse.text);
        snippetData = [];
    }

    const summaryMap = new Map(snippetData.map(item => [item.title, item.summary]));

    const sourcesWithSnippets: Source[] = uniqueSources.map(source => ({
      ...source,
      snippet: summaryMap.get(source.title) || 'No specific summary was generated from the context.',
    }));

    // Step 3: Resolve all redirect URLs to their final destination.
    const resolvedSources = await Promise.all(
        sourcesWithSnippets.map(async (source) => {
            const resolvedUri = await resolveRedirect(source.uri);
            return { ...source, uri: resolvedUri };
        })
    );
    
    return resolvedSources;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to fetch search results from Gemini API. Please check your connection or API key.");
  }
};