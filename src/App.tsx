import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabaseClient'
import { Auth } from './components/Auth'
import { Timeline } from './components/Timeline'
import './App.css'

function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (loading) {
    return (
      <div className="app-loading">
        <p>読み込み中...</p>
      </div>
    )
  }

  if (!session) {
    return <Auth />
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>mini-X</h1>
        <button className="signout" onClick={() => supabase.auth.signOut()}>
          ログアウト
        </button>
      </header>
      <main>
        <Timeline session={session} />
      </main>
    </div>
  )
}

export default App
