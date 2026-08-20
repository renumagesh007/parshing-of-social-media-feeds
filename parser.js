// parser.js
// Handles parsing of various social feed inputs into a normalized post format.

class FeedParser {
  /**
   * Helper to format dates cleanly
   */
  static normalizeDate(dateStr) {
    if (!dateStr) return new Date().toISOString();
    const parsed = Date.parse(dateStr);
    return isNaN(parsed) ? new Date().toISOString() : new Date(parsed).toISOString();
  }

  /**
   * Parse RSS 2.0 Feed (XML)
   */
  static parseRSS(xmlString) {
    const logs = [];
    const posts = [];
    logs.push("Initializing DOMParser for RSS (XML)...");
    
    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlString, "text/xml");
      
      // Check for parsing errors
      const parserError = xmlDoc.querySelector("parsererror");
      if (parserError) {
        throw new Error(parserError.textContent || "XML Parsing Error");
      }
      
      const channel = xmlDoc.querySelector("channel");
      if (!channel) {
        throw new Error("Invalid RSS: No <channel> element found.");
      }
      
      const channelTitle = channel.querySelector("title")?.textContent || "RSS Feed";
      logs.push(`Successfully parsed channel. Title: "${channelTitle}"`);
      
      const items = xmlDoc.querySelectorAll("item");
      logs.push(`Found ${items.length} <item> elements to parse.`);
      
      items.forEach((item, index) => {
        logs.push(`--- Parsing Item ${index + 1} ---`);
        
        const title = item.querySelector("title")?.textContent || "No Title";
        const link = item.querySelector("link")?.textContent || "";
        const guid = item.querySelector("guid")?.textContent || `rss_${index}_${Date.now()}`;
        const pubDate = item.querySelector("pubDate")?.textContent || "";
        
        // Handle Creator (support standard namespaces if present)
        let author = item.querySelector("creator")?.textContent || 
                     item.querySelector("dc\\:creator")?.textContent || 
                     item.querySelector("author")?.textContent || 
                     channelTitle;
        
        // Content / Description
        let content = item.querySelector("description")?.textContent || 
                      item.querySelector("encoded")?.textContent || 
                      item.querySelector("content\\:encoded")?.textContent || "";
        
        // Strip HTML tags for clean text content if needed, or keep for rich text
        const cleanContent = content.replace(/<[^>]*>/g, '').trim();
        
        // Thumbnail/Media
        let mediaUrl = "";
        const mediaThumbnail = item.querySelector("thumbnail") || item.querySelector("media\\:thumbnail");
        if (mediaThumbnail) {
          mediaUrl = mediaThumbnail.getAttribute("url") || "";
          logs.push(`Extracted media thumbnail URL from <media:thumbnail>: ${mediaUrl}`);
        } else {
          // Fallback: try to extract first img src from HTML content
          const imgMatch = content.match(/<img[^>]+src="([^">]+)"/);
          if (imgMatch && imgMatch[1]) {
            mediaUrl = imgMatch[1];
            logs.push(`Extracted fallback media image from description HTML: ${mediaUrl}`);
          }
        }
        
        logs.push(`Extracted Title: "${title.substring(0, 40)}..."`);
        logs.push(`Extracted Author: "${author}"`);
        logs.push(`Extracted Date: "${pubDate}"`);

        posts.push({
          id: guid,
          platform: "rss",
          authorName: author,
          authorHandle: channelTitle.replace(/\s+/g, '').toLowerCase().substring(0, 15),
          authorAvatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=150&auto=format&fit=crop", // generic feed icon
          verified: false,
          publishedDate: this.normalizeDate(pubDate),
          content: cleanContent || title,
          mediaUrl: mediaUrl,
          link: link,
          engagement: {
            likes: Math.floor(Math.random() * 150) + 5,
            shares: Math.floor(Math.random() * 40) + 1,
            comments: Math.floor(Math.random() * 15)
          },
          tags: this.extractHashtags(cleanContent || title)
        });
      });
      
      logs.push(`Parsing complete. Successfully normalized ${posts.length} posts.`);
      return { posts, logs, success: true };
    } catch (error) {
      logs.push(`[ERROR] Parsing RSS XML failed: ${error.message}`);
      return { posts: [], logs, success: false, error: error.message };
    }
  }

  /**
   * Parse Atom Feed (XML)
   */
  static parseAtom(xmlString) {
    const logs = [];
    const posts = [];
    logs.push("Initializing DOMParser for Atom (XML)...");
    
    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlString, "text/xml");
      
      const parserError = xmlDoc.querySelector("parsererror");
      if (parserError) {
        throw new Error(parserError.textContent || "XML Parsing Error");
      }
      
      const feed = xmlDoc.querySelector("feed");
      if (!feed) {
        // Try atom namespace fallback
        const feedAlternative = xmlDoc.documentElement.nodeName === "feed" ? xmlDoc.documentElement : null;
        if (!feedAlternative) throw new Error("Invalid Atom: No <feed> root element found.");
      }
      
      const feedTitle = xmlDoc.querySelector("feed > title")?.textContent || "Atom Feed";
      logs.push(`Successfully parsed feed. Title: "${feedTitle}"`);
      
      const entries = xmlDoc.querySelectorAll("entry");
      logs.push(`Found ${entries.length} <entry> elements to parse.`);
      
      entries.forEach((entry, index) => {
        logs.push(`--- Parsing Entry ${index + 1} ---`);
        
        const id = entry.querySelector("id")?.textContent || `atom_${index}_${Date.now()}`;
        const title = entry.querySelector("title")?.textContent || "No Title";
        
        let link = "";
        const linkElem = entry.querySelector("link[rel='alternate']") || entry.querySelector("link");
        if (linkElem) {
          link = linkElem.getAttribute("href") || "";
        }
        
        const published = entry.querySelector("published")?.textContent || 
                          entry.querySelector("updated")?.textContent || "";
        
        const authorName = entry.querySelector("author > name")?.textContent || feedTitle;
        
        // Content
        let content = entry.querySelector("content")?.textContent || 
                      entry.querySelector("summary")?.textContent || "";
                      
        // Youtube specific namespaces
        const ytVideoId = entry.querySelector("videoId") || entry.querySelector("yt\\:videoId");
        let mediaUrl = "";
        
        const mediaGroup = entry.querySelector("group") || entry.querySelector("media\\:group");
        if (mediaGroup) {
          const thumbnail = mediaGroup.querySelector("thumbnail") || mediaGroup.querySelector("media\\:thumbnail");
          if (thumbnail) {
            mediaUrl = thumbnail.getAttribute("url") || "";
            logs.push(`Extracted media thumbnail URL from <media:group>: ${mediaUrl}`);
          }
          if (!content) {
            content = mediaGroup.querySelector("description")?.textContent || 
                      mediaGroup.querySelector("media\\:description")?.textContent || "";
          }
        }
        
        // If still no thumbnail, check namespace-less tags
        if (!mediaUrl) {
          const thumbnail = entry.querySelector("thumbnail");
          if (thumbnail) mediaUrl = thumbnail.getAttribute("url") || "";
        }
        
        const cleanContent = content.replace(/<[^>]*>/g, '').trim();
        const isYoutube = ytVideoId || link.includes("youtube.com") || link.includes("youtu.be");
        
        logs.push(`Extracted Title: "${title.substring(0, 40)}..."`);
        logs.push(`Extracted Author: "${authorName}"`);
        logs.push(`Extracted Date: "${published}"`);

        posts.push({
          id: id,
          platform: isYoutube ? "youtube" : "rss",
          authorName: authorName,
          authorHandle: isYoutube ? "MKBHD" : feedTitle.replace(/\s+/g, '').toLowerCase().substring(0, 15),
          authorAvatar: isYoutube 
            ? "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop"
            : "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=150&auto=format&fit=crop",
          verified: isYoutube ? true : false,
          publishedDate: this.normalizeDate(published),
          content: cleanContent || title,
          mediaUrl: mediaUrl,
          link: link,
          engagement: {
            likes: isYoutube ? Math.floor(Math.random() * 15000) + 1200 : Math.floor(Math.random() * 100),
            shares: isYoutube ? Math.floor(Math.random() * 5000) + 100 : Math.floor(Math.random() * 20),
            comments: isYoutube ? Math.floor(Math.random() * 8000) + 50 : Math.floor(Math.random() * 10)
          },
          tags: this.extractHashtags(cleanContent || title)
        });
      });
      
      logs.push(`Atom parsing complete. Normalized ${posts.length} entries.`);
      return { posts, logs, success: true };
    } catch (error) {
      logs.push(`[ERROR] Parsing Atom XML failed: ${error.message}`);
      return { posts: [], logs, success: false, error: error.message };
    }
  }

  /**
   * Parse JSON Feed
   */
  static parseJSONFeed(jsonString) {
    const logs = [];
    const posts = [];
    logs.push("Parsing raw JSON Feed string...");
    
    try {
      const feed = JSON.parse(jsonString);
      if (!feed.title || !feed.items || !Array.isArray(feed.items)) {
        throw new Error("Invalid JSON Feed structure: must have 'title' and 'items' array.");
      }
      
      logs.push(`Successfully loaded JSON Feed. Title: "${feed.title}"`);
      logs.push(`Found ${feed.items.length} items.`);
      
      feed.items.forEach((item, index) => {
        logs.push(`--- Parsing JSON Feed Item ${index + 1} ---`);
        const author = item.authors?.[0] || feed.author || {};
        const authorName = author.name || "Anonymous";
        const authorAvatar = author.avatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=150&auto=format&fit=crop";
        
        logs.push(`Extracted Title: "${item.title}"`);
        logs.push(`Extracted Author: "${authorName}"`);
        
        posts.push({
          id: item.id || `json_${index}_${Date.now()}`,
          platform: "json_feed",
          authorName: authorName,
          authorHandle: feed.title.replace(/\s+/g, '').toLowerCase().substring(0, 15),
          authorAvatar: authorAvatar,
          verified: false,
          publishedDate: this.normalizeDate(item.date_published || item.date_modified),
          content: item.content_text || item.summary || item.content_html?.replace(/<[^>]*>/g, '') || item.title,
          mediaUrl: item.image || item.banner_image || "",
          link: item.url || feed.home_page_url || "",
          engagement: {
            likes: Math.floor(Math.random() * 200) + 10,
            shares: Math.floor(Math.random() * 50) + 5,
            comments: Math.floor(Math.random() * 25)
          },
          tags: this.extractHashtags(item.content_text || item.title)
        });
      });
      
      logs.push(`JSON Feed parsing complete. Normalized ${posts.length} posts.`);
      return { posts, logs, success: true };
    } catch (error) {
      logs.push(`[ERROR] Parsing JSON Feed failed: ${error.message}`);
      return { posts: [], logs, success: false, error: error.message };
    }
  }

  /**
   * Parse Twitter Mock JSON
   */
  static parseTwitterJSON(jsonString) {
    const logs = [];
    const posts = [];
    logs.push("Parsing raw Twitter/X JSON...");
    
    try {
      const tweet = JSON.parse(jsonString);
      if (!tweet.id || !tweet.user) {
        throw new Error("Invalid Tweet structure: missing 'id' or 'user' fields.");
      }
      
      logs.push(`Successfully loaded Tweet. Author: @${tweet.user.screen_name}`);
      
      const hashtags = tweet.entities?.hashtags?.map(h => typeof h === 'string' ? h : h.text) || [];
      const mediaUrl = tweet.entities?.media?.[0]?.media_url_https || "";
      
      posts.push({
        id: tweet.id_str || tweet.id.toString(),
        platform: "twitter",
        authorName: tweet.user.name,
        authorHandle: tweet.user.screen_name,
        authorAvatar: tweet.user.profile_image_url_https,
        verified: !!tweet.user.verified,
        publishedDate: this.normalizeDate(tweet.created_at),
        content: tweet.full_text || tweet.text || "",
        mediaUrl: mediaUrl,
        link: `https://twitter.com/${tweet.user.screen_name}/status/${tweet.id}`,
        engagement: {
          likes: tweet.favorite_count || 0,
          shares: tweet.retweet_count || 0,
          comments: Math.floor((tweet.favorite_count || 0) * 0.05)
        },
        tags: hashtags
      });
      
      logs.push(`Twitter parsing complete. Normalized 1 Tweet.`);
      return { posts, logs, success: true };
    } catch (error) {
      logs.push(`[ERROR] Parsing Twitter JSON failed: ${error.message}`);
      return { posts: [], logs, success: false, error: error.message };
    }
  }

  /**
   * Parse Instagram Mock HTML
   */
  static parseInstagramHTML(htmlString) {
    const logs = [];
    const posts = [];
    logs.push("Initializing DOMParser for Instagram HTML...");
    
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlString, "text/html");
      
      const container = doc.querySelector(".instagram-post-container");
      if (!container) {
        throw new Error("Could not find '.instagram-post-container' element in HTML.");
      }
      
      logs.push("Found Instagram container element.");
      
      const id = container.getAttribute("data-post-id") || `ig_${Date.now()}`;
      const authorAvatar = doc.querySelector(".profile-pic")?.getAttribute("src") || "";
      const authorName = doc.querySelector(".username")?.textContent?.trim() || "instagram_user";
      const location = doc.querySelector(".location")?.textContent?.trim() || "";
      const mediaUrl = doc.querySelector(".post-image")?.getAttribute("src") || "";
      
      const likesText = doc.querySelector(".likes-count")?.textContent || "0";
      const likesMatch = likesText.match(/([\d,]+)/);
      const likes = likesMatch ? parseInt(likesMatch[1].replace(/,/g, ""), 10) : 0;
      
      const captionText = doc.querySelector(".caption")?.textContent?.trim() || "";
      const dateText = doc.querySelector(".timestamp")?.textContent?.trim() || "";
      
      logs.push(`Extracted Username: ${authorName}`);
      logs.push(`Extracted Location: ${location}`);
      logs.push(`Extracted Media URL: ${mediaUrl}`);
      logs.push(`Extracted Likes: ${likes}`);
      
      const cleanContent = captionText.replace(authorName, "").trim(); // Remove repeated username prefix in captions
      
      posts.push({
        id: id,
        platform: "instagram",
        authorName: authorName,
        authorHandle: authorName,
        authorAvatar: authorAvatar || "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=150&auto=format&fit=crop",
        verified: false,
        publishedDate: this.normalizeDate(dateText),
        content: cleanContent || captionText,
        mediaUrl: mediaUrl,
        link: `https://instagram.com/p/${id}`,
        engagement: {
          likes: likes,
          shares: Math.floor(likes * 0.04),
          comments: Math.floor(likes * 0.02)
        },
        tags: this.extractHashtags(captionText)
      });
      
      logs.push(`Instagram parsing complete. Normalized 1 Instagram post.`);
      return { posts, logs, success: true };
    } catch (error) {
      logs.push(`[ERROR] Parsing Instagram HTML failed: ${error.message}`);
      return { posts: [], logs, success: false, error: error.message };
    }
  }

  /**
   * Advanced Rule-based Parser Configurator
   * Takes raw content and applies custom selector maps.
   */
  static parseCustomRules(rawText, rules, formatType) {
    const logs = [];
    const posts = [];
    logs.push(`Executing custom rules parser for format type: ${formatType}...`);
    
    try {
      if (formatType === "xml" || formatType === "html") {
        const parser = new DOMParser();
        const doc = parser.parseFromString(rawText, formatType === "xml" ? "text/xml" : "text/html");
        
        const parserError = doc.querySelector("parsererror");
        if (parserError) {
          throw new Error(parserError.textContent || "XML/HTML DOM Syntax Error");
        }
        
        const itemSelector = rules.itemSelector || (formatType === "xml" ? "item" : "article");
        const items = doc.querySelectorAll(itemSelector);
        logs.push(`Applied item selector "${itemSelector}". Found ${items.length} items.`);
        
        items.forEach((item, index) => {
          logs.push(`Processing Custom Item ${index + 1}...`);
          
          const title = rules.titleSelector ? item.querySelector(rules.titleSelector)?.textContent : item.querySelector("title")?.textContent;
          const link = rules.linkSelector ? (item.querySelector(rules.linkSelector)?.getAttribute("href") || item.querySelector(rules.linkSelector)?.textContent) : item.querySelector("link")?.textContent;
          const content = rules.contentSelector ? item.querySelector(rules.contentSelector)?.textContent : (item.querySelector("description")?.textContent || item.querySelector("content")?.textContent);
          const author = rules.authorSelector ? item.querySelector(rules.authorSelector)?.textContent : (item.querySelector("author")?.textContent || item.querySelector("creator")?.textContent);
          const date = rules.dateSelector ? item.querySelector(rules.dateSelector)?.textContent : (item.querySelector("pubDate")?.textContent || item.querySelector("published")?.textContent);
          
          let mediaUrl = "";
          if (rules.imageSelector) {
            const imgElem = item.querySelector(rules.imageSelector);
            if (imgElem) {
              mediaUrl = imgElem.getAttribute("src") || imgElem.getAttribute("url") || imgElem.textContent;
            }
          }
          
          posts.push({
            id: `custom_${index}_${Date.now()}`,
            platform: "custom",
            authorName: (author || "Custom Parser").trim(),
            authorHandle: "custom_parser",
            authorAvatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=150&auto=format&fit=crop",
            verified: false,
            publishedDate: this.normalizeDate(date),
            content: (content || title || "No Content").replace(/<[^>]*>/g, '').trim(),
            mediaUrl: mediaUrl || "",
            link: link || "",
            engagement: {
              likes: 0,
              shares: 0,
              comments: 0
            },
            tags: this.extractHashtags(content || title || "")
          });
        });
      } else if (formatType === "json") {
        logs.push("Evaluating JSON paths...");
        const json = JSON.parse(rawText);
        
        // Find items array
        let items = [];
        if (rules.itemsPath) {
          items = this.resolveJsonPath(json, rules.itemsPath) || [];
        } else {
          // Auto guess: look for first array property
          if (Array.isArray(json)) {
            items = json;
          } else {
            for (const key in json) {
              if (Array.isArray(json[key])) {
                items = json[key];
                logs.push(`Guessed items array at key: "${key}"`);
                break;
              }
            }
          }
        }
        
        logs.push(`Found ${items.length} items in JSON array.`);
        
        items.forEach((item, index) => {
          const title = rules.titlePath ? this.resolveJsonPath(item, rules.titlePath) : (item.title || item.name);
          const link = rules.linkPath ? this.resolveJsonPath(item, rules.linkPath) : (item.link || item.url);
          const content = rules.contentPath ? this.resolveJsonPath(item, rules.contentPath) : (item.content || item.description || item.body || item.text);
          const author = rules.authorPath ? this.resolveJsonPath(item, rules.authorPath) : (item.author || item.user?.name);
          const date = rules.datePath ? this.resolveJsonPath(item, rules.datePath) : (item.date || item.created_at || item.published);
          const mediaUrl = rules.imagePath ? this.resolveJsonPath(item, rules.imagePath) : (item.image || item.media || item.thumbnail);
          
          posts.push({
            id: item.id || `custom_json_${index}_${Date.now()}`,
            platform: "custom",
            authorName: (typeof author === 'object' ? author.name : author) || "Custom JSON",
            authorHandle: "custom_parser",
            authorAvatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=150&auto=format&fit=crop",
            verified: false,
            publishedDate: this.normalizeDate(date),
            content: (content || title || "No Content").toString(),
            mediaUrl: mediaUrl || "",
            link: link || "",
            engagement: {
              likes: 0,
              shares: 0,
              comments: 0
            },
            tags: this.extractHashtags((content || title || "").toString())
          });
        });
      }
      
      logs.push(`Custom parsing complete. Normalized ${posts.length} posts.`);
      return { posts, logs, success: true };
    } catch (error) {
      logs.push(`[ERROR] Custom parsing failed: ${error.message}`);
      return { posts: [], logs, success: false, error: error.message };
    }
  }

  /**
   * Helper to resolve dot-notation paths in objects (e.g. 'user.profile.avatar')
   */
  static resolveJsonPath(obj, path) {
    if (!path || !obj) return null;
    return path.split('.').reduce((acc, part) => {
      return acc && acc[part] !== undefined ? acc[part] : null;
    }, obj);
  }

  /**
   * Helper to extract tags from post text content
   */
  static extractHashtags(text) {
    if (!text) return [];
    const matches = text.match(/#(\w+)/g);
    if (!matches) return [];
    return matches.map(tag => tag.slice(1).toLowerCase());
  }
}

if (typeof module !== 'undefined') {
  module.exports = FeedParser;
}
