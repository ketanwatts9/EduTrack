const GITHUB_USERNAME_PATTERN = /^[A-Za-z0-9-]{1,39}$/

export async function fetchGitHubProfile(username, signal) {
  const normalizedUsername = username.trim()
  if (!GITHUB_USERNAME_PATTERN.test(normalizedUsername)) {
    throw new Error('Enter a valid GitHub username.')
  }

  const response = await fetch(
    `https://api.github.com/users/${encodeURIComponent(normalizedUsername)}`,
    {
      headers: { Accept: 'application/vnd.github+json' },
      signal,
    }
  )

  if (response.status === 404) {
    throw new Error('No GitHub profile was found for that username.')
  }

  if (!response.ok) {
    throw new Error('GitHub is unavailable right now. Please try again.')
  }

  const profile = await response.json()
  if (
    !profile ||
    typeof profile.login !== 'string' ||
    typeof profile.avatar_url !== 'string' ||
    typeof profile.public_repos !== 'number' ||
    typeof profile.followers !== 'number'
  ) {
    throw new Error('GitHub returned an unexpected profile response.')
  }

  return {
    login: profile.login,
    name: profile.name || profile.login,
    bio: profile.bio || 'No public biography available.',
    avatarUrl: profile.avatar_url,
    publicRepos: profile.public_repos,
    followers: profile.followers,
    htmlUrl: `https://github.com/${encodeURIComponent(profile.login)}`,
  }
}
