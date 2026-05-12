import postgres from 'postgres'

const connectionString = process.env.DATABASE_URL || 'postgres://localhost:5432/superstream'

function parseConnectionString(connStr: string) {
  const url = new URL(connStr)
  return {
    host: url.hostname || 'localhost',
    port: parseInt(url.port) || 5432,
    user: url.username || 'postgres',
    password: url.password || '',
    database: url.pathname.slice(1) || 'superstream',
  }
}

const config = parseConnectionString(connectionString)

export interface Streamer {
  id: number
  wallet_address: string
  username: string
  onchain_registered: boolean
  signature: string
  created_at: Date
  updated_at: Date
}

export interface Tip {
  id: number
  streamer_id: number
  tip_uuid: string
  tip_link_id: string | null
  sender_username: string
  sender_wallet: string | null
  amount: bigint
  message: string | null
  tip_type: string
  tx_signature: string
  created_at: Date
}

export interface TipLink {
  id: number
  streamer_id: number
  link_uuid: string
  name: string | null
  tip_type: string
  is_active: boolean
  created_at: Date
}

let sql: ReturnType<typeof postgres>

export function getSql() {
  if (!sql) {
    sql = postgres(connectionString)
  }
  return sql
}

export async function ensureDatabaseExists(): Promise<void> {
  const { host, port, user, password, database } = config
  
  const adminSql = postgres({
    host,
    port,
    user,
    password,
    database: 'postgres',
    ssl: "require"
  })

  try {
    const result = await adminSql`
      SELECT 1 FROM pg_database WHERE datname = ${database}
    `

    if (result.length === 0) {
      console.log(`Database "${database}" not found. Creating...`)
      await adminSql.unsafe(`CREATE DATABASE "${database}"`)
      console.log(`Database "${database}" created successfully.`)
    } else {
      console.log(`Database "${database}" already exists.`)
    }
  } catch (error) {
    console.error('Error checking/creating database:', error)
    throw error
  } finally {
    await adminSql.end()
  }
}

export async function createStreamersTable(): Promise<void> {
  const sql = getSql()
  await sql`
    CREATE TABLE IF NOT EXISTS streamers (
      id SERIAL PRIMARY KEY,
      wallet_address VARCHAR(66) UNIQUE NOT NULL,
      username VARCHAR(50) UNIQUE NOT NULL,
      onchain_registered BOOLEAN DEFAULT FALSE,
      signature TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `
}

export async function insertStreamer(
  walletAddress: string,
  username: string,
  signature: string
): Promise<Streamer> {
  const sql = getSql()
  const [streamer] = await sql<Streamer[]>`
    INSERT INTO streamers (wallet_address, username, signature)
    VALUES (${walletAddress}, ${username}, ${signature})
    RETURNING *
  `
  return streamer
}

export async function getStreamerByWallet(walletAddress: string): Promise<Streamer | null> {
  const sql = getSql()
  const [streamer] = await sql<Streamer[]>`
    SELECT * FROM streamers WHERE wallet_address = ${walletAddress}
  `
  return streamer || null
}

export async function getStreamerByUsername(username: string): Promise<Streamer | null> {
  const sql = getSql()
  const [streamer] = await sql<Streamer[]>`
    SELECT * FROM streamers WHERE username = ${username}
  `
  return streamer || null
}

export async function updateStreamerOnchainRegistered(id: number): Promise<void> {
  const sql = getSql()
  await sql`
    UPDATE streamers 
    SET onchain_registered = TRUE, updated_at = CURRENT_TIMESTAMP
    WHERE id = ${id}
  `
}

export async function getPendingStreamers(): Promise<Streamer[]> {
  const sql = getSql()
  return sql<Streamer[]>`
    SELECT * FROM streamers WHERE onchain_registered = FALSE
  `
}

export async function createTipsTable(): Promise<void> {
  const sql = getSql()
  await sql`
    CREATE TABLE IF NOT EXISTS tip_links (
      id SERIAL PRIMARY KEY,
      streamer_id INTEGER REFERENCES streamers(id),
      link_uuid UUID UNIQUE NOT NULL,
      name VARCHAR(100),
      tip_type VARCHAR(20) NOT NULL DEFAULT 'support',
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `
  await sql`
    CREATE TABLE IF NOT EXISTS tips (
      id SERIAL PRIMARY KEY,
      streamer_id INTEGER REFERENCES streamers(id),
      tip_uuid UUID UNIQUE NOT NULL,
      tip_link_id UUID,
      sender_username VARCHAR(50) NOT NULL,
      sender_wallet VARCHAR(66),
      amount BIGINT NOT NULL,
      message TEXT,
      tip_type VARCHAR(20) NOT NULL DEFAULT 'support',
      tx_signature VARCHAR(100) UNIQUE NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `
}

export async function insertTip(
  streamerId: number,
  tipUuid: string,
  tipLinkId: string | null,
  senderUsername: string,
  senderWallet: string | null,
  amount: string,
  message: string | null,
  tipType: string,
  txSignature: string
): Promise<Tip> {
  const sql = getSql()
  const [tip] = await sql<Tip[]>`
    INSERT INTO tips (streamer_id, tip_uuid, tip_link_id, sender_username, sender_wallet, amount, message, tip_type, tx_signature)
    VALUES (${streamerId}, ${tipUuid}, ${tipLinkId}, ${senderUsername}, ${senderWallet}, ${amount}, ${message}, ${tipType}, ${txSignature})
    RETURNING *
  `
  return tip
}

export async function getTipsByStreamerId(streamerId: number): Promise<Tip[]> {
  const sql = getSql()
  return sql<Tip[]>`
    SELECT * FROM tips WHERE streamer_id = ${streamerId} ORDER BY created_at DESC
  `
}

export async function getTipByUuid(tipUuid: string): Promise<Tip | null> {
  const sql = getSql()
  const [tip] = await sql<Tip[]>`
    SELECT * FROM tips WHERE tip_uuid = ${tipUuid}
  `
  return tip || null
}

export async function getTipByTxSignature(txSignature: string): Promise<Tip | null> {
  const sql = getSql()
  const [tip] = await sql<Tip[]>`
    SELECT * FROM tips WHERE tx_signature = ${txSignature}
  `
  return tip || null
}

export async function createTipLink(
  streamerId: number,
  linkUuid: string,
  name: string | null,
  tipType: string
): Promise<TipLink> {
  const sql = getSql()
  const [tipLink] = await sql<TipLink[]>`
    INSERT INTO tip_links (streamer_id, link_uuid, name, tip_type)
    VALUES (${streamerId}, ${linkUuid}, ${name}, ${tipType})
    RETURNING *
  `
  return tipLink
}

export async function getTipLinksByStreamerId(streamerId: number): Promise<TipLink[]> {
  const sql = getSql()
  return sql<TipLink[]>`
    SELECT * FROM tip_links WHERE streamer_id = ${streamerId} ORDER BY created_at DESC
  `
}

export async function getTipLinkByUuid(linkUuid: string): Promise<TipLink | null> {
  const sql = getSql()
  const [tipLink] = await sql<TipLink[]>`
    SELECT * FROM tip_links WHERE link_uuid = ${linkUuid}
  `
  return tipLink || null
}

export async function getStreamerLeaderboard(streamerId: number, limit: number = 10): Promise<{ sender_username: string; total_amount: bigint; tip_count: bigint }[]> {
  const sql = getSql()
  return sql<{ sender_username: string; total_amount: bigint; tip_count: bigint }[]>`
    SELECT sender_username, SUM(amount) as total_amount, COUNT(*) as tip_count
    FROM tips
    WHERE streamer_id = ${streamerId}
    GROUP BY sender_username
    ORDER BY total_amount DESC
    LIMIT ${limit}
  `
}

export async function getTipLinkByUuidWithStreamer(uuid: string): Promise<(TipLink & { streamer_username: string; streamer_wallet: string }) | null> {
  const sql = getSql()
  const [result] = await sql<(TipLink & { streamer_username: string; streamer_wallet: string })[]>`
    SELECT tl.*, s.username as streamer_username, s.wallet_address as streamer_wallet
    FROM tip_links tl
    JOIN streamers s ON tl.streamer_id = s.id
    WHERE tl.link_uuid = ${uuid} AND tl.is_active = TRUE
  `
  return result || null
}

export async function deactivateTipLinkById(linkId: number): Promise<void> {
  const sql = getSql()
  await sql`
    UPDATE tip_links 
    SET is_active = FALSE
    WHERE id = ${linkId}
  `
}

export async function toggleTipLinkActive(linkId: number): Promise<boolean> {
  const sql = getSql()
  const [tipLink] = await sql<TipLink[]>`
    UPDATE tip_links 
    SET is_active = NOT is_active
    WHERE id = ${linkId}
    RETURNING *
  `
  return tipLink?.is_active || false
}

export async function getStreamerDashboardStats(streamerId: number) {
  const sql = getSql()
  const [stats] = await sql<{ total_tips: bigint; total_amount: bigint }[]>`
    SELECT COUNT(*) as total_tips, COALESCE(SUM(amount), 0) as total_amount
    FROM tips
    WHERE streamer_id = ${streamerId}
  `
  const recentTips = await getTipsByStreamerId(streamerId)
  const tipLinks = await getTipLinksByStreamerId(streamerId)
  
  return {
    total_tips: Number(stats?.total_tips || 0),
    total_amount: stats?.total_amount?.toString() || '0',
    recent_tips: recentTips.slice(0, 10),
    tip_links: tipLinks,
  }
}

export interface CreatorWithStats {
  username: string
  wallet_address: string
  total_tips: bigint
  total_amount: bigint
}

export async function getAllStreamersWithStats(limit: number = 50, offset: number = 0): Promise<CreatorWithStats[]> {
  const sql = getSql()
  return sql<CreatorWithStats[]>`
    SELECT 
      s.username,
      s.wallet_address,
      COALESCE(COUNT(t.id), 0) as total_tips,
      COALESCE(SUM(t.amount), 0) as total_amount
    FROM streamers s
    LEFT JOIN tips t ON s.id = t.streamer_id
    GROUP BY s.id, s.username, s.wallet_address
    ORDER BY total_amount DESC
    LIMIT ${limit}
    OFFSET ${offset}
  `
}

export interface CreatorProfile extends Streamer {
  total_tips: number
  total_amount: string
  tip_links: TipLink[]
}

export async function getCreatorProfileByUsername(username: string): Promise<CreatorProfile | null> {
  const sql = getSql()
  const streamer = await getStreamerByUsername(username)
  if (!streamer) return null

  const [stats] = await sql<{ total_tips: bigint; total_amount: bigint }[]>`
    SELECT COUNT(*) as total_tips, COALESCE(SUM(amount), 0) as total_amount
    FROM tips
    WHERE streamer_id = ${streamer.id}
  `

  const tipLinks = await getTipLinksByStreamerId(streamer.id)

  return {
    ...streamer,
    total_tips: Number(stats?.total_tips || 0),
    total_amount: stats?.total_amount?.toString() || '0',
    tip_links: tipLinks.filter(link => link.is_active),
  }
}

export async function getTipsByTipLinkId(tipLinkId: string): Promise<Tip[]> {
  const sql = getSql()
  return sql<Tip[]>`
    SELECT * FROM tips WHERE tip_link_id = ${tipLinkId} ORDER BY created_at DESC
  `
}

export async function getTipLinkWithStats(uuid: string): Promise<(TipLink & { streamer_username: string; streamer_wallet: string; total_tips: bigint; total_amount: bigint }) | null> {
  const sql = getSql()
  const [result] = await sql<(TipLink & { streamer_username: string; streamer_wallet: string; total_tips: bigint; total_amount: bigint })[]>`
    SELECT 
      tl.*, 
      s.username as streamer_username, 
      s.wallet_address as streamer_wallet,
      COALESCE(COUNT(t.id), 0) as total_tips,
      COALESCE(SUM(t.amount), 0) as total_amount
    FROM tip_links tl
    JOIN streamers s ON tl.streamer_id = s.id
    LEFT JOIN tips t ON t.tip_link_id = tl.link_uuid
    WHERE tl.link_uuid = ${uuid}
    GROUP BY tl.id, s.username, s.wallet_address
  `
  return result || null
}

export { sql }
