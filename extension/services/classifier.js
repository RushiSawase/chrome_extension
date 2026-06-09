const rules = {
  productive: [
    {
      category: 'Development Tools',
      domains: ['github.com', 'gitlab.com', 'bitbucket.org', 'npmjs.com', 'vercel.com', 'netlify.com'],
      keywords: ['developer', 'devtools', 'api', 'console.cloud']
    },
    {
      category: 'Coding Platforms',
      domains: ['leetcode.com', 'hackerrank.com', 'codeforces.com', 'geeksforgeeks.org', 'codecademy.com'],
      keywords: ['coding', 'algorithm', 'practice']
    },
    {
      category: 'Documentation',
      domains: ['developer.mozilla.org', 'docs.github.com', 'react.dev', 'nodejs.org', 'expressjs.com', 'mongodb.com'],
      keywords: ['docs.', 'documentation', '/docs']
    },
    {
      category: 'Education',
      domains: ['coursera.org', 'edx.org', 'khanacademy.org', 'udemy.com', 'freecodecamp.org'],
      keywords: ['learn', 'course', 'tutorial']
    },
    {
      category: 'AI Assistance',
      domains: ['chat.openai.com', 'claude.ai', 'gemini.google.com'],
      keywords: ['openai', 'assistant']
    }
  ],
  unproductive: [
    {
      category: 'Social Media',
      domains: ['instagram.com', 'facebook.com', 'twitter.com', 'x.com', 'reddit.com', 'tiktok.com', 'snapchat.com'],
      keywords: ['social', 'reels', 'shorts']
    },
    {
      category: 'Streaming',
      domains: ['youtube.com', 'netflix.com', 'primevideo.com', 'hotstar.com', 'hulu.com', 'twitch.tv'],
      keywords: ['watch', 'stream', 'video']
    },
    {
      category: 'Entertainment',
      domains: ['spotify.com', '9gag.com', 'buzzfeed.com', 'imdb.com'],
      keywords: ['entertainment', 'memes']
    }
  ],
  neutral: [
    {
      category: 'Communication',
      domains: ['mail.google.com', 'outlook.live.com', 'slack.com', 'teams.microsoft.com', 'discord.com'],
      keywords: ['mail', 'inbox', 'chat']
    },
    {
      category: 'Search',
      domains: ['google.com', 'bing.com', 'duckduckgo.com'],
      keywords: ['search']
    }
  ]
};

export const normalizeDomain = (value = '') => {
  if (!value || typeof value !== 'string') {
    return '';
  }

  try {
    const hasProtocol = /^https?:\/\//i.test(value);
    const url = new URL(hasProtocol ? value : `https://${value}`);
    return url.hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return value
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .split('/')[0]
      .split('?')[0]
      .trim();
  }
};

const matchesDomain = (domain, candidate) => domain === candidate || domain.endsWith(`.${candidate}`);

const matchRule = (domain, rawValue, productivityType) => {
  const match = rules[productivityType].find((rule) => {
    const domainMatch = rule.domains.some((candidate) => matchesDomain(domain, candidate));
    const keywordMatch = rule.keywords.some((keyword) => rawValue.includes(keyword));
    return domainMatch || keywordMatch;
  });

  return match
    ? {
        category: match.category,
        productivityType
      }
    : null;
};

export const classifyWebsite = (value) => {
  const domain = normalizeDomain(value);
  const rawValue = `${value || ''}`.toLowerCase();
  const classification =
    matchRule(domain, rawValue, 'productive') ||
    matchRule(domain, rawValue, 'unproductive') ||
    matchRule(domain, rawValue, 'neutral') || {
      category: 'Uncategorized',
      productivityType: 'neutral'
    };

  return {
    domain,
    ...classification
  };
};
