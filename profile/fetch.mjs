import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(__dirname, 'config.json');
const OUTPUT_PATH = path.join(__dirname, 'data', 'github.json');

const GRAPHQL_QUERY = `
  query ProfileData($login: String!) {
    user(login: $login) {
      login
      name
      followers {
        totalCount
      }
      contributionsCollection {
        totalCommitContributions
        totalIssueContributions
        totalPullRequestContributions
        totalPullRequestReviewContributions
        restrictedContributionsCount
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              contributionCount
              date
              weekday
            }
          }
        }
      }
      repositories(
        first: 100
        ownerAffiliations: OWNER
        isFork: false
        privacy: PUBLIC
        orderBy: { field: STARGAZERS, direction: DESC }
      ) {
        totalCount
        nodes {
          name
          stargazerCount
          languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
            edges {
              size
              node {
                name
                color
              }
            }
          }
        }
      }
    }
  }
`;

async function main() {
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) {
    console.log('GITHUB_TOKEN is not set. Skipping GitHub API fetch (sample data will be used if no cached data exists).');
    process.exit(0);
  }

  const configRaw = await fs.readFile(CONFIG_PATH, 'utf8');
  const config = JSON.parse(configRaw);
  const login = config.githubLogin || config.username;

  if (!login) {
    console.error('Missing githubLogin or username in profile/config.json');
    process.exit(1);
  }

  console.log(`Fetching GitHub GraphQL data for "${login}"...`);

  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'VyBanshee-Profile-Cards/1.0'
    },
    body: JSON.stringify({
      query: GRAPHQL_QUERY,
      variables: { login }
    })
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`GitHub API HTTP ${response.status}: ${text}`);
  }

  const json = await response.json();
  if (json.errors?.length) {
    throw new Error(`GitHub GraphQL errors: ${JSON.stringify(json.errors)}`);
  }

  const user = json.data?.user;
  if (!user) {
    throw new Error(`GitHub user "${login}" not found.`);
  }

  const contrib = user.contributionsCollection;
  const repoNodes = user.repositories?.nodes || [];
  const totalStars = repoNodes.reduce((sum, repo) => sum + (repo.stargazerCount || 0), 0);

  const languageMap = new Map();
  for (const repo of repoNodes) {
    for (const edge of repo.languages?.edges || []) {
      const langName = edge.node?.name;
      if (!langName) continue;
      const prev = languageMap.get(langName) || { name: langName, size: 0, color: edge.node.color || '#3B82F6' };
      prev.size += edge.size || 0;
      languageMap.set(langName, prev);
    }
  }

  const languages = Array.from(languageMap.values()).sort((a, b) => b.size - a.size);

  const output = {
    fetchedAt: new Date().toISOString(),
    login: user.login,
    followers: user.followers?.totalCount ?? 0,
    stats: {
      commits: (contrib.totalCommitContributions ?? 0) + (contrib.restrictedContributionsCount ?? 0),
      prs: contrib.totalPullRequestContributions ?? 0,
      issues: contrib.totalIssueContributions ?? 0,
      stars: totalStars,
      repos: user.repositories?.totalCount ?? repoNodes.length
    },
    calendar: contrib.contributionCalendar,
    languages
  };

  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(OUTPUT_PATH, JSON.stringify(output, null, 2), 'utf8');
  console.log(`Saved GitHub data to ${path.relative(ROOT_DIR, OUTPUT_PATH)}`);
}

main().catch((err) => {
  console.error('Failed to fetch GitHub data:', err);
  process.exit(1);
});
