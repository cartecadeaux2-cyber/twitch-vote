import { useCallback, useEffect, useState } from 'react'
import { getLeaderboard } from '../lib/api'

function LeaderboardPage() {
  const [rows, setRows] = useState([])
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const data = await getLeaderboard()
      setRows(data)
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }, [])

  useEffect(() => {
    const id = setInterval(load, 3000)
    const firstLoadId = setTimeout(() => {
      load()
    }, 0)
    return () => {
      clearInterval(id)
      clearTimeout(firstLoadId)
    }
  }, [load])

  return (
    <main className="page">
      <h1>Leaderboard</h1>
      <p className="subtitle">Classement global des combattants</p>
      {error && <p className="error">{error}</p>}

      <section className="card">
        {rows.length === 0 ? (
          <p>Aucun resultat pour le moment.</p>
        ) : (
          <ol className="leaderboard">
            {rows.map((row) => (
              <li key={row.player_name}>
                <span>{row.player_name}</span>
                <strong>{row.points_total} pts</strong>
              </li>
            ))}
          </ol>
        )}
      </section>
      <a href="/panel">Retour au panel</a>
    </main>
  )
}

export default LeaderboardPage
