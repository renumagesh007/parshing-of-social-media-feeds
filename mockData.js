// mockData.js
// Mock data and sample feeds for testing the Social Media Feed Parser

const MOCK_RAW_FEEDS = {
  reddit_rss: `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>Reddit: /r/technology - Technology News &amp; Discussion</title>
    <link>https://www.reddit.com/r/technology</link>
    <description>Subreddit dedicated to tech news and developments</description>
    <language>en-us</language>
    <lastBuildDate>Thu, 20 Aug 2026 08:30:00 GMT</lastBuildDate>
    <item>
      <title>Researchers announce breakthrough in solid-state battery charging speeds, claiming 5-minute full charge</title>
      <link>https://www.reddit.com/r/technology/comments/solid_state_breakthrough</link>
      <guid>reddit_post_1</guid>
      <pubDate>Thu, 20 Aug 2026 07:15:22 GMT</pubDate>
      <dc:creator>u/EnergyInnovator</dc:creator>
      <description>&lt;p&gt;A team of engineers at MIT has published a paper detailing a new solid-state battery architecture using a novel composite electrolyte that prevents dendrite formation, enabling safe, ultra-rapid charging cycles.&lt;/p&gt;</description>
      <media:thumbnail url="https://picsum.photos/id/1018/800/600" width="800" height="600"/>
    </item>
    <item>
      <title>Open-source AI models now run locally on mobile chips with 50% less power consumption</title>
      <link>https://www.reddit.com/r/technology/comments/local_ai_mobile</link>
      <guid>reddit_post_2</guid>
      <pubDate>Wed, 19 Aug 2026 21:40:10 GMT</pubDate>
      <dc:creator>u/CodeWizard</dc:creator>
      <description>&lt;p&gt;The latest release of the unified edge-inference library compiles weights directly into neural processing units (NPUs), achieving unprecedented efficiency. No internet required.&lt;/p&gt;</description>
      <media:thumbnail url="https://picsum.photos/id/1025/800/600" width="800" height="600"/>
    </item>
    <item>
      <title>A deep dive into the global microchip supply chains in 2026</title>
      <link>https://www.reddit.com/r/technology/comments/microchip_supply_chains</link>
      <guid>reddit_post_3</guid>
      <pubDate>Wed, 19 Aug 2026 14:10:05 GMT</pubDate>
      <dc:creator>u/SiliconStrategist</dc:creator>
      <description>&lt;p&gt;As production centers decentralize, new fabrication facilities in Europe and North America are beginning pilot runs, shifting the balance of tech sovereignty.&lt;/p&gt;</description>
      <media:thumbnail url="https://picsum.photos/id/1031/800/600" width="800" height="600"/>
    </item>
  </channel>
</rss>`,

  youtube_atom: `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xmlns:yt="http://www.youtube.com/xml/schemas/2015">
  <link rel="alternate" href="https://www.youtube.com/channel/UCyWqMod6XJc-v8tli55XgQA"/>
  <title>MKBHD - Tech Reviews</title>
  <updated>2026-08-19T18:05:12+00:00</updated>
  <entry>
    <id>yt:video:xR8yHqN_D1k</id>
    <yt:videoId>xR8yHqN_D1k</yt:videoId>
    <yt:channelId>UCyWqMod6XJc-v8tli55XgQA</yt:channelId>
    <title>The Holographic Smartphone: 6 Months Later!</title>
    <link rel="alternate" href="https://www.youtube.com/watch?v=xR8yHqN_D1k"/>
    <author>
      <name>Marques Brownlee</name>
      <uri>https://www.youtube.com/channel/UCyWqMod6XJc-v8tli55XgQA</uri>
    </author>
    <published>2026-08-19T18:00:00+00:00</published>
    <updated>2026-08-19T18:05:12+00:00</updated>
    <media:group xmlns:media="http://search.yahoo.com/mrss/">
      <media:title>The Holographic Smartphone: 6 Months Later!</media:title>
      <media:content url="https://www.youtube.com/v/xR8yHqN_D1k?version=3" type="application/x-shockwave-flash" width="640" height="390"/>
      <media:thumbnail url="https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&amp;w=800&amp;auto=format&amp;fit=crop" width="480" height="360"/>
      <media:description>Reviewing the holographic display phone after half a year of daily use. Is it a gimmick or the future of mobile interaction? Spoiler alert: the battery life took a hit.</media:description>
      <media:community>
        <media:starRating count="240500" average="4.89" min="1" max="5"/>
        <media:statistics views="3102450"/>
      </media:community>
    </media:group>
  </entry>
</feed>`,

  json_feed: `{
  "version": "https://jsonfeed.org/version/1.1",
  "title": "Design & UX Trends",
  "home_page_url": "https://designlux.example.com",
  "feed_url": "https://designlux.example.com/feed.json",
  "description": "Weekly deep dives into UI/UX, interactions, and design systems.",
  "items": [
    {
      "id": "design_post_1",
      "title": "Why Glassmorphism is Making a Major Comeback in OS Design",
      "content_text": "From desktop environments to smartphone UI overlays, glassmorphic panels and depth blurs are dominating current design languages. The key lies in subtle borders and high performance hardware rendering.",
      "url": "https://designlux.example.com/posts/glassmorphism-comeback",
      "image": "https://picsum.photos/id/1062/800/600",
      "date_published": "2026-08-20T05:00:00Z",
      "authors": [
        {
          "name": "Sarah Miller",
          "avatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop"
        }
      ]
    },
    {
      "id": "design_post_2",
      "title": "Designing for Spatial Computing: Micro-animations and Eye Tracking",
      "content_text": "Micro-animations serve as the tactile feedback of the spatial computer era. Subtle scaling, shadows shifting based on user focus, and smooth entry transitions form the baseline of spatial interfaces.",
      "url": "https://designlux.example.com/posts/spatial-computing-ux",
      "image": "https://picsum.photos/id/1069/800/600",
      "date_published": "2026-08-18T10:15:00Z",
      "authors": [
        {
          "name": "David Chen",
          "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop"
        }
      ]
    }
  ]
}`,

  twitter_raw_json: `{
  "id": "18239012831203",
  "created_at": "Thu Aug 20 06:45:10 +0000 2026",
  "full_text": "Just launched our new CSS Grid layout toolkit! Glassmorphism effects + auto-scaling responsive grids. Check the demo site: grid-glass.dev 🚀✨ #webdesign #css3 #devtool",
  "user": {
    "name": "Alex Riviera",
    "screen_name": "alex_codes",
    "profile_image_url_https": "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=150&auto=format&fit=crop",
    "followers_count": 42100,
    "verified": true
  },
  "retweet_count": 342,
  "favorite_count": 1820,
  "entities": {
    "hashtags": [
      {"text": "webdesign"},
      {"text": "css3"},
      {"text": "devtool"}
    ],
    "media": [
      {
        "media_url_https": "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=800&auto=format&fit=crop"
      }
    ]
  }
}`,

  instagram_raw_html: `<!DOCTYPE html>
<html>
<body>
  <div class="instagram-post-container" data-post-id="C-Instagram99">
    <div class="post-header">
      <img class="profile-pic" src="https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?q=80&w=150&auto=format&fit=crop" alt="Elena Rostova">
      <span class="username">elena_travels</span>
      <span class="location">Santorini, Greece</span>
    </div>
    <div class="post-media">
      <img class="post-image" src="https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?q=80&w=800&auto=format&fit=crop" alt="Sunsets in Santorini">
    </div>
    <div class="post-details">
      <span class="likes-count">48,209 likes</span>
      <div class="caption">
        <strong>elena_travels</strong> Chasing golden hours in Greece. There is absolutely nothing like the white roofs and blue domes in Santorini. Where is your dream vacation destination? 🇬🇷🌅 #travel #greece #santorini #wanderlust
      </div>
      <span class="timestamp">August 19, 2026</span>
    </div>
  </div>
</body>
</html>`
};

const PREPOPULATED_POSTS = [
  {
    id: "prep_1",
    platform: "twitter",
    authorName: "Alex Riviera",
    authorHandle: "alex_codes",
    authorAvatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=150&auto=format&fit=crop",
    verified: true,
    publishedDate: "2026-08-20T06:45:10Z",
    content: "Just launched our new CSS Grid layout toolkit! Glassmorphism effects + auto-scaling responsive grids. Check the demo site: grid-glass.dev 🚀✨ #webdesign #css3 #devtool",
    mediaUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=800&auto=format&fit=crop",
    link: "https://grid-glass.dev",
    engagement: {
      likes: 1820,
      shares: 342,
      comments: 98
    },
    tags: ["webdesign", "css3", "devtool"]
  },
  {
    id: "prep_2",
    platform: "reddit",
    authorName: "u/EnergyInnovator",
    authorHandle: "r/technology",
    authorAvatar: "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?q=80&w=150&auto=format&fit=crop",
    verified: false,
    publishedDate: "2026-08-20T07:15:22Z",
    content: "Researchers announce breakthrough in solid-state battery charging speeds, claiming 5-minute full charge. MIT engineers published a paper detailing a new solid-state battery architecture using a novel composite electrolyte.",
    mediaUrl: "https://picsum.photos/id/1018/800/600",
    link: "https://www.reddit.com/r/technology/comments/solid_state_breakthrough",
    engagement: {
      likes: 4520,
      shares: 981,
      comments: 652
    },
    tags: ["battery", "mit", "science"]
  },
  {
    id: "prep_3",
    platform: "youtube",
    authorName: "Marques Brownlee",
    authorHandle: "MKBHD",
    authorAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop",
    verified: true,
    publishedDate: "2026-08-19T18:00:00Z",
    content: "The Holographic Smartphone: 6 Months Later! Reviewing the holographic display phone after half a year of daily use. Is it a gimmick or the future of mobile interaction? Spoiler alert: the battery life took a hit.",
    mediaUrl: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800&auto=format&fit=crop",
    link: "https://www.youtube.com/watch?v=xR8yHqN_D1k",
    engagement: {
      likes: 240500,
      shares: 12500,
      comments: 18450
    },
    tags: ["tech", "smartphone", "review", "hologram"]
  },
  {
    id: "prep_4",
    platform: "instagram",
    authorName: "Elena Rostova",
    authorHandle: "elena_travels",
    authorAvatar: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?q=80&w=150&auto=format&fit=crop",
    verified: false,
    publishedDate: "2026-08-19T14:30:00Z",
    content: "Chasing golden hours in Greece. There is absolutely nothing like the white roofs and blue domes in Santorini. Where is your dream vacation destination? 🇬🇷🌅 #travel #greece #santorini #wanderlust",
    mediaUrl: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?q=80&w=800&auto=format&fit=crop",
    link: "https://instagram.com/p/C-Instagram99",
    engagement: {
      likes: 48209,
      shares: 2011,
      comments: 1045
    },
    tags: ["travel", "greece", "santorini", "wanderlust"]
  },
  {
    id: "prep_5",
    platform: "mastodon",
    authorName: "Vera Webb",
    authorHandle: "vera@functional.cafe",
    authorAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop",
    verified: false,
    publishedDate: "2026-08-20T08:05:00Z",
    content: "Just spent 3 hours refactoring a functional pipeline in Haskell and reduced memory footprint by 40%. The elegance of pure functions makes my heart warm. ☕💻 #haskell #functionalprogramming #coding #cleanbuild",
    mediaUrl: "",
    link: "https://functional.cafe/@vera/10892019318",
    engagement: {
      likes: 85,
      shares: 42,
      comments: 12
    },
    tags: ["haskell", "functionalprogramming", "coding"]
  },
  {
    id: "prep_6",
    platform: "reddit",
    authorName: "u/CodeWizard",
    authorHandle: "r/technology",
    authorAvatar: "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?q=80&w=150&auto=format&fit=crop",
    verified: false,
    publishedDate: "2026-08-19T21:40:10Z",
    content: "Open-source AI models now run locally on mobile chips with 50% less power consumption. The latest release of the unified edge-inference library compiles weights directly into NPUs.",
    mediaUrl: "https://picsum.photos/id/1025/800/600",
    link: "https://www.reddit.com/r/technology/comments/local_ai_mobile",
    engagement: {
      likes: 2190,
      shares: 310,
      comments: 198
    },
    tags: ["ai", "mobile", "opensource"]
  }
];
