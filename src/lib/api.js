import { supabase } from './supabase'

const MAIN_SESSION_ID = 1

export async function getSession() {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .eq('id', MAIN_SESSION_ID)
    .single()

  if (error) throw error
  return data
}

export async function createOrUpdateVoteSession(payload) {
  const upsertData = {
    id: MAIN_SESSION_ID,
    state: 'vote',
    player_a: payload.playerA,
    player_b: payload.playerB,
    points: payload.points,
    vote_end_at: payload.voteEndAt,
    winner: null,
  }

  const { error } = await supabase.from('sessions').upsert(upsertData)
  if (error) throw error
}

export async function setState(state) {
  const { error } = await supabase.from('sessions').update({ state }).eq('id', MAIN_SESSION_ID)
  if (error) throw error
}

export async function confirmWinner(winner) {
  const session = await getSession()
  if (!session) return

  const nextTotal = (await getLeaderboardScore(winner)) + (session.points ?? 0)

  const { error: leaderboardError } = await supabase.from('leaderboard').upsert({
    player_name: winner,
    points_total: nextTotal,
  })

  if (leaderboardError) throw leaderboardError

  const { error: sessionError } = await supabase
    .from('sessions')
    .update({ state: 'result', winner })
    .eq('id', MAIN_SESSION_ID)

  if (sessionError) throw sessionError
}

export async function getVotesByChoice() {
  const { data, error } = await supabase
    .from('votes')
    .select('choice')
    .eq('session_id', MAIN_SESSION_ID)

  if (error) throw error
  return data ?? []
}

export async function vote(choice) {
  const viewerId = getOrCreateViewerId()
  const { error } = await supabase.from('votes').upsert({
    session_id: MAIN_SESSION_ID,
    viewer_id: viewerId,
    choice,
  })

  if (error) throw error
}

export async function clearVotes() {
  const { error } = await supabase.from('votes').delete().eq('session_id', MAIN_SESSION_ID)
  if (error) throw error
}

export async function getLeaderboard() {
  const { data, error } = await supabase
    .from('leaderboard')
    .select('*')
    .order('points_total', { ascending: false })

  if (error) throw error
  return data ?? []
}

async function getLeaderboardScore(playerName) {
  const { data, error } = await supabase
    .from('leaderboard')
    .select('points_total')
    .eq('player_name', playerName)
    .maybeSingle()

  if (error) throw error
  return data?.points_total ?? 0
}

function getOrCreateViewerId() {
  const key = 'twitch_vote_viewer_id'
  const existing = localStorage.getItem(key)
  if (existing) return existing

  const newId = `viewer_${crypto.randomUUID()}`
  localStorage.setItem(key, newId)
  return newId
}
