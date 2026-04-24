import { useCallback, useEffect, useMemo, useState } from 'react'
import { getSession, getVotesByChoice, vote } from '../lib/api'

function PanelPage() {
  const [session, setSession] = useState(null)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [alreadyVoted, setAlreadyVoted] = useState(false)
  const [error, setError] = useState('')
  const [stats, setStats] = useState({ total: 0 })

  const viewState = session?.state ?? 'waiting'

  const refresh = useCallback(async () => {
    try {
      const [sessionData, votesData] = await Promise.all([getSession(), getVotesByChoice()])
      setSession(sessionData)
      setStats({ total: votesData.length })
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }, [])

  useEffect(() => {
    const id = setInterval(() => {
      refresh()
    }, 2000)
    const firstLoadId = setTimeout(() => {
      refresh()
    }, 0)
    return () => {
      clearInterval(id)
      clearTimeout(firstLoadId)
    }
  }, [refresh])

  useEffect(() => {
    if (!session?.vote_end_at) return
    const timer = setInterval(() => {
      const diff = Math.max(0, Math.round((new Date(session.vote_end_at) - new Date()) / 1000))
      setSecondsLeft(diff)
    }, 1000)
    return () => clearInterval(timer)
  }, [session?.vote_end_at])

  async function castVote(choice) {
    try {
      await vote(choice)
      setAlreadyVoted(true)
      await refresh()
    } catch (err) {
      setError(err.message)
    }
  }

  const title = useMemo(() => {
    if (viewState === 'vote') return 'Vote en cours'
    if (viewState === 'combat') return 'Combat en cours'
    if (viewState === 'result') return 'Resultat du duel'
    return 'Attente du prochain duel'
  }, [viewState])

  return (
    <main className="page">
      <h1>Viewer Panel</h1>
      <p className="subtitle">{title}</p>
      {error && <p className="error">{error}</p>}

      {!session && <section className="card">Connexion aux donnees...</section>}

      {session && viewState === 'waiting' && (
        <section className="card">
          <h2>Etat attente</h2>
          <p>L admin prepare le prochain vote.</p>
        </section>
      )}

      {session && viewState === 'vote' && (
        <section className="card">
          <h2>Etat vote</h2>
          <p>
            {session.player_a} vs {session.player_b}
          </p>
          <p>Timer: {secondsLeft}s</p>
          <div className="actions">
            <button disabled={alreadyVoted} onClick={() => castVote(session.player_a)}>
              Voter {session.player_a}
            </button>
            <button disabled={alreadyVoted} onClick={() => castVote(session.player_b)}>
              Voter {session.player_b}
            </button>
          </div>
          <p>{alreadyVoted ? 'Vote enregistre.' : 'Tu peux voter une fois.'}</p>
          <p>Total votes: {stats.total}</p>
        </section>
      )}

      {session && viewState === 'combat' && (
        <section className="card">
          <h2>Etat combat</h2>
          <p>
            Le duel est lance: {session.player_a} vs {session.player_b}
          </p>
          <p>Attends la confirmation du gagnant par le streamer.</p>
        </section>
      )}

      {session && viewState === 'result' && (
        <section className="card">
          <h2>Etat resultat</h2>
          <p>
            Gagnant: <strong>{session.winner}</strong>
          </p>
          <p>Points gagnes: {session.points}</p>
          <a href="/leaderboard">Voir le leaderboard</a>
        </section>
      )}
    </main>
  )
}

export default PanelPage
