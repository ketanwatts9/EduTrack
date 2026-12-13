import { useState } from 'react'
import InputField from './InputField.jsx'
import Button from './Button.jsx'
import LoadingSpinner from './LoadingSpinner.jsx'
import { fetchGitHubProfile } from '../services/githubApi.js'
import './GitHubProfileLookup.css'

export default function GitHubProfileLookup() {
  const [username, setUsername] = useState('')
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setProfile(null)

    try {
      const result = await fetchGitHubProfile(username)
      setProfile(result)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to load profile.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="github-lookup" aria-labelledby="github-lookup-title">
      <div className="github-lookup__header">
        <div>
          <p className="github-lookup__eyebrow">Instructor spotlight</p>
          <h2 id="github-lookup-title">Explore a developer profile</h2>
        </div>
        <p className="github-lookup__intro">
          Search GitHub to discover an instructor&apos;s public development work.
        </p>
      </div>

      <form className="github-lookup__form" onSubmit={handleSubmit} noValidate>
        <InputField
          label="GitHub username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="e.g. octocat"
          required
          maxLength={39}
        />
        <Button type="submit" disabled={loading || !username.trim()}>
          {loading ? 'Searching...' : 'Find profile'}
        </Button>
      </form>

      <div className="github-lookup__result" aria-live="polite">
        {loading && <LoadingSpinner message="Loading GitHub profile..." />}
        {error && <p className="github-lookup__error" role="alert">{error}</p>}
        {profile && (
          <article className="github-profile">
            <img src={profile.avatarUrl} alt={`${profile.name} profile`} className="github-profile__avatar" />
            <div className="github-profile__body">
              <p className="github-profile__login">@{profile.login}</p>
              <h3>{profile.name}</h3>
              <p>{profile.bio}</p>
              <div className="github-profile__stats">
                <span><strong>{profile.publicRepos}</strong> repositories</span>
                <span><strong>{profile.followers}</strong> followers</span>
              </div>
              <a href={profile.htmlUrl} target="_blank" rel="noreferrer">
                View GitHub profile
              </a>
            </div>
          </article>
        )}
      </div>
    </section>
  )
}
