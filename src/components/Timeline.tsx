import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabaseClient'
import type { Tweet } from '../types'

const MAX_LENGTH = 280

export function Timeline({ session }: { session: Session }) {
  const [tweets, setTweets] = useState<Tweet[]>([])
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [posting, setPosting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const username =
    (session.user.user_metadata?.username as string | undefined) ??
    session.user.email?.split('@')[0] ??
    '名無し'

  useEffect(() => {
    fetchTweets()

    const channel = supabase
      .channel('tweets-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'tweets' },
        (payload) => {
          setTweets((prev) => [payload.new as Tweet, ...prev])
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  async function fetchTweets() {
    setLoading(true)
    const { data, error } = await supabase
      .from('tweets')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) setError(error.message)
    else setTweets(data ?? [])
    setLoading(false)
  }

  async function handlePost(e: FormEvent) {
    e.preventDefault()
    const trimmed = content.trim()
    if (!trimmed) return

    setPosting(true)
    setError(null)

    const { error } = await supabase.from('tweets').insert({
      user_id: session.user.id,
      username,
      content: trimmed,
    })

    if (error) setError(error.message)
    else setContent('')
    setPosting(false)
  }

  return (
    <div className="timeline">
      <form className="composer" onSubmit={handlePost}>
        <textarea
          placeholder="いまどうしてる?"
          value={content}
          maxLength={MAX_LENGTH}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
        />
        <div className="composer-footer">
          <span className="char-count">
            {content.length}/{MAX_LENGTH}
          </span>
          <button type="submit" disabled={posting || !content.trim()}>
            {posting ? '投稿中...' : 'つぶやく'}
          </button>
        </div>
      </form>

      {error && <p className="auth-error">{error}</p>}

      {loading ? (
        <p className="loading">読み込み中...</p>
      ) : tweets.length === 0 ? (
        <p className="loading">まだつぶやきがありません。最初の一言をどうぞ。</p>
      ) : (
        <ul className="tweet-list">
          {tweets.map((tweet) => (
            <li key={tweet.id} className="tweet">
              <div className="tweet-avatar">{tweet.username.charAt(0).toUpperCase()}</div>
              <div className="tweet-body">
                <div className="tweet-header">
                  <span className="tweet-username">{tweet.username}</span>
                  <span className="tweet-time">
                    {new Date(tweet.created_at).toLocaleString('ja-JP')}
                  </span>
                </div>
                <p className="tweet-content">{tweet.content}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
