import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchGitHubProfile } from '../services/githubApi.js'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('fetchGitHubProfile', () => {
  it('maps a successful GitHub response into the profile shape', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        login: 'octocat',
        name: 'The Octocat',
        bio: 'A GitHub mascot',
        avatar_url: 'https://github.com/images/error/octocat_happy.gif',
        public_repos: 8,
        followers: 12,
      }),
    })
    vi.stubGlobal('fetch', fetchMock)

    await expect(fetchGitHubProfile('octocat')).resolves.toEqual({
      login: 'octocat',
      name: 'The Octocat',
      bio: 'A GitHub mascot',
      avatarUrl: 'https://github.com/images/error/octocat_happy.gif',
      publicRepos: 8,
      followers: 12,
      htmlUrl: 'https://github.com/octocat',
    })
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.github.com/users/octocat',
      expect.objectContaining({ headers: { Accept: 'application/vnd.github+json' } })
    )
  })

  it('returns a useful error for an unknown username', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 404 }))

    await expect(fetchGitHubProfile('missing-user')).rejects.toThrow(
      'No GitHub profile was found for that username.'
    )
  })
})
