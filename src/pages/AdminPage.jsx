import { useEffect, useMemo, useState } from 'react'
import { characters } from '../data/characters'
import {
  clearVotes,
  confirmWinner,
  createOrUpdateVoteSession,
  getSession,
  getVotesByChoice,
  setState,
} from '../lib/api'

const pointOptions = [1, 2, 3, 5]

function AdminPage() {
  const [playerA, setPlayerA] = useState(characters[0])
  const [playerB, setPlayerB] = useState(characters[1])
  const [points, setPoints] = useState(1)
  const [session, setSession] = useState(null)
  const [voteStats, setVoteStats] = useState({ a: 0, b: 0, total: 0 })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const adminScreen = useMemo(() => {
    if (!session || session.state === 'waiting') return 'setup'
    if (session.state === 'vote' || session.state === 'combat') return 'live'
    return 'result'
  }, [session])

  useEffect(() => {
    const id = setInterval(() => {
      refreshAll()
    }, 2000)
    refreshAll()
    return () => clearInterval(id)
  }, [])

  async function refreshAll() {
    try {
      const [sessionData, votesData] = await Promise.all([getSession(), getVotesByChoice()])
      setSession(sessionData)
      setVoteStats(computeStats(votesData, sessionData?.player_a, sessionData?.player_b))
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  async function launchVote() {
    if (playerA === playerB) {
      setError('Joueur A et Joueur B doivent etre differents.')
      return
    }

    setLoading(true)
    try {
      await clearVotes()
      await createOrUpdateVoteSession({
        playerA,
        playerB,
        points,
        voteEndAt: new Date(Date.now() + 30 * 1000).toISOString(),
      })
      await refreshAll()
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function startCombat() {
    setLoading(true)
    try {
      await setState('combat')
      await refreshAll()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function pickWinner(winner) {
    setLoading(true)
    try {
      await confirmWinner(winner)
      await refreshAll()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function resetForNextFight() {
    setLoading(true)
    try {
      await clearVotes()
      await setState('waiting')
      await refreshAll()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page">
      <h1>Admin Mobile</h1>
      <p className="subtitle">Ecran 1: setup - Ecran 2: live - Ecran 3: resultat</p>
      {error && <p className="error">{error}</p>}

      {adminScreen === 'setup' && (
        <section className="card">
          <h2>1) Prepare le vote</h2>
          <label>
            Joueur A
            <select value={playerA} onChange={(e) => setPlayerA(e.target.value)}>
              {characters.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Joueur B
            <select value={playerB} onChange={(e) => setPlayerB(e.target.value)}>
              {characters.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Points a gagner
            <select value={points} onChange={(e) => setPoints(Number(e.target.value))}>
              {pointOptions.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
          <button onClick={launchVote} disabled={loading}>
            LANCER LE VOTE
          </button>
        </section>
      )}

      {adminScreen === 'live' && session && (
        <section className="card">
          <h2>2) Vote en direct</h2>
          <p>
            {session.player_a} vs {session.player_b} ({session.points} pts)
          </p>
          <div className="stats">
            <div>
              <strong>{session.player_a}</strong>
              <span>{voteStats.aPercent}%</span>
            </div>
            <div>
              <strong>{session.player_b}</strong>
              <span>{voteStats.bPercent}%</span>
            </div>
          </div>
          <p>Total votes: {voteStats.total}</p>

          {session.state === 'vote' && (
            <button onClick={startCombat} disabled={loading}>
              STOPPER LE VOTE (debut combat)
            </button>
          )}

          {session.state === 'combat' && (
            <>
              <p>Combat en cours. Choisis le gagnant.</p>
              <button onClick={() => pickWinner(session.player_a)} disabled={loading}>
                CONFIRMER {session.player_a}
              </button>
              <button onClick={() => pickWinner(session.player_b)} disabled={loading}>
                CONFIRMER {session.player_b}
              </button>
            </>
          )}
        </section>
      )}

      {adminScreen === 'result' && session && (
        <section className="card">
          <h2>3) Resultat</h2>
          <p>
            Gagnant: <strong>{session.winner}</strong>
          </p>
          <button onClick={resetForNextFight} disabled={loading}>
            RELANCER UN NOUVEAU DUEL
          </button>
        </section>
      )}
    </main>
  )
}

function computeStats(votes, playerA, playerB) {
  const countA = votes.filter((v) => v.choice === playerA).length
  const countB = votes.filter((v) => v.choice === playerB).length
  const total = countA + countB
  const aPercent = total === 0 ? 0 : Math.round((countA / total) * 100)
  const bPercent = total === 0 ? 0 : 100 - aPercent
  return { a: countA, b: countB, total, aPercent, bPercent }
}

export default AdminPage
