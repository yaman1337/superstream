import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { 
  ensureDatabaseExists,
  createStreamersTable, 
  createTipsTable,
  getStreamerByWallet, 
  getStreamerByUsername,
  insertStreamer,
  getSql,
  updateStreamerOnchainRegistered,
  createTipLink,
  getTipLinksByStreamerId,
  getTipLinkByUuidWithStreamer,
  getTipLinkByUuid,
  deactivateTipLinkById,
  toggleTipLinkActive,
  getTipsByStreamerId,
  getStreamerLeaderboard,
  getStreamerDashboardStats,
  getAllStreamersWithStats,
  getCreatorProfileByUsername,
  getTipsByTipLinkId,
  getTipLinkWithStats
} from './db'
import { RelayerService } from './relayer'
import { startIndexer } from './indexer'
import { startWebSocketServer } from './ws-server'
import tipjarIdl from './idl/tipjar.json'

const app = new Hono()

let relayer: RelayerService | null = null

app.use('*', cors({
  origin: ['http://localhost:3000', 'http://localhost:3001', 'http://engine.superstream.fun'],
  allowMethods: ['POST', 'GET', 'PATCH', 'DELETE', 'OPTIONS'],
  credentials: true,
}))

app.get('/health', (c) => {
  return c.json({ status: 'ok', message: 'API is running' })
})

app.get('/api/public/tip-link/:uuid', async (c) => {
  try {
    const uuid = c.req.param('uuid')

    if (!uuid) {
      return c.json({ error: 'UUID is required' }, 400)
    }

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    if (!uuidRegex.test(uuid)) {
      return c.json({ error: 'Invalid UUID format. Expected format: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx' }, 400)
    }

    const tipLink = await getTipLinkByUuidWithStreamer(uuid)
    if (!tipLink) {
      return c.json({ error: 'Tip link not found' }, 404)
    }

    return c.json({
      success: true,
      data: {
        id: tipLink.id,
        uuid: tipLink.link_uuid,
        name: tipLink.name,
        tip_type: tipLink.tip_type,
        is_active: tipLink.is_active,
        streamer_username: tipLink.streamer_username,
        streamer_wallet: tipLink.streamer_wallet,
        created_at: tipLink.created_at,
      },
    })
  } catch (error) {
    console.error('Failed to get public tip link:', error)
    return c.json({ error: 'Failed to get tip link' }, 500)
  }
})

app.post('/api/register-streamer', async (c) => {
  try {
    const body = await c.req.json()
    const { wallet_address, username, signature } = body
    
    if (!wallet_address || !username || !signature) {
      return c.json({ error: 'Missing required fields: wallet_address, username, signature' }, 400)
    }

    const existingByUsername = await getStreamerByUsername(username)
    if (existingByUsername) {
      return c.json({ error: 'Username already taken' }, 400)
    }

    if (relayer) {
      const usernameAvailable = await relayer.checkUsernameAvailable(username)
      if (!usernameAvailable) {
        return c.json({ error: 'Username already taken on-chain' }, 400)
      }
    }

    const existingByWallet = await getStreamerByWallet(wallet_address)
    if (existingByWallet) {
      return c.json({ error: 'Wallet already registered' }, 400)
    }

    const streamer = await insertStreamer(wallet_address, username, signature)
    
    if (relayer) {
      relayer.registerStreamerByRelayer({
        username,
        streamerWallet: wallet_address
      }).then(async (txSignature) => {
        console.log(`On-chain registration successful: ${txSignature}`)
        await updateStreamerOnchainRegistered(streamer.id)
      }).catch((error) => {
        console.error(`On-chain registration failed for ${username}:`, error)
      })
    }
    
    return c.json({ 
      success: true, 
      message: 'Streamer registration saved to database. On-chain registration in progress.',
      data: streamer,
    })
  } catch (error) {
    console.error('Failed to save streamer:', error)
    return c.json({ error: 'Failed to save streamer' }, 500)
  }
})

app.get('/api/streamer/wallet/:wallet', async (c) => {
  const wallet = c.req.param('wallet')
  
  if (!wallet) {
    return c.json({ error: 'Wallet address is required' }, 400)
  }

  try {
    const streamer = await getStreamerByWallet(wallet)
    if (!streamer) {
      return c.json({ error: 'Streamer not found' }, 404)
    }

    return c.json({
      success: true,
      data: streamer,
    })
  } catch (error) {
    console.error('Failed to get streamer:', error)
    return c.json({ error: 'Failed to get streamer' }, 500)
  }
})

app.get('/api/streamer/username/:username', async (c) => {
  try {
    const username = c.req.param('username')
  
    if (!username) {
      return c.json({ error: 'Username is required' }, 400)
    }

    const streamer = await getStreamerByUsername(username)
    if (!streamer) {
      return c.json({ error: 'Streamer not found' }, 404)
    }

    return c.json({
      success: true,
      data: streamer,
    })
  } catch (error) {
    console.error('Failed to get streamer by username:', error)
    return c.json({ error: 'Failed to get streamer by username' }, 500)
  }
})

app.post('/api/tip-links', async (c) => {
  try {
    const body = await c.req.json()
    const { streamer_wallet, name, tip_type } = body
    
    if (!streamer_wallet || !name || !tip_type) {
      return c.json({ error: 'Missing required fields: streamer_wallet, name, tip_type' }, 400)
    }

    if (tip_type !== 'livestream' && tip_type !== 'support') {
      return c.json({ error: 'tip_type must be either "livestream" or "support"' }, 400)
    }

    const streamer = await getStreamerByWallet(streamer_wallet)
    if (!streamer) {
      return c.json({ error: 'Streamer not found' }, 404)
    }

    if (!streamer.onchain_registered) {
      return c.json({ error: 'Streamer must be registered on-chain to create tip links' }, 400)
    }

    const uuid = crypto.randomUUID()
    const tipLink = await createTipLink(streamer.id, uuid, name, tip_type)

    return c.json({
      success: true,
      data: tipLink,
    })
  } catch (error) {
    console.error('Failed to create tip link:', error)
    return c.json({ error: 'Failed to create tip link' }, 500)
  }
})

app.get('/api/tip-links/by-wallet/:wallet', async (c) => {
  try {
    const wallet = c.req.param('wallet')

    if (!wallet) {
      return c.json({ error: 'Wallet address is required' }, 400)
    }

    const streamer = await getStreamerByWallet(wallet)
    if (!streamer) {
      return c.json({ error: 'Streamer not found' }, 404)
    }

    const tipLinks = await getTipLinksByStreamerId(streamer.id)

    return c.json({
      success: true,
      data: tipLinks,
    })
  } catch (error) {
    console.error('Failed to get tip links:', error)
    return c.json({ error: 'Failed to get tip links' }, 500)
  }
})

app.get('/api/tip-links/:uuid', async (c) => {
  try {
    const uuid = c.req.param('uuid')

    if (!uuid) {
      return c.json({ error: 'UUID is required' }, 400)
    }

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    if (!uuidRegex.test(uuid)) {
      return c.json({ error: 'Invalid UUID format. Expected format: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx' }, 400)
    }

    const tipLink = await getTipLinkWithStats(uuid)
    if (!tipLink) {
      return c.json({ error: 'Tip link not found' }, 404)
    }

    return c.json({
      success: true,
      data: {
        id: tipLink.id,
        streamer_id: tipLink.streamer_id,
        link_uuid: tipLink.link_uuid,
        name: tipLink.name,
        tip_type: tipLink.tip_type,
        is_active: tipLink.is_active,
        created_at: tipLink.created_at,
        streamer_username: tipLink.streamer_username,
        streamer_wallet: tipLink.streamer_wallet,
        total_tips: Number(tipLink.total_tips),
        total_amount: tipLink.total_amount.toString(),
      },
    })
  } catch (error) {
    console.error('Failed to get tip link:', error)
    return c.json({ error: 'Failed to get tip link' }, 500)
  }
})

app.get('/api/tip-links/:uuid/tips', async (c) => {
  try {
    const uuid = c.req.param('uuid')

    if (!uuid) {
      return c.json({ error: 'UUID is required' }, 400)
    }

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    if (!uuidRegex.test(uuid)) {
      return c.json({ error: 'Invalid UUID format. Expected format: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx' }, 400)
    }

    const tips = await getTipsByTipLinkId(uuid)

    return c.json({
      success: true,
      data: tips.map(tip => ({
        id: tip.id,
        sender_username: tip.sender_username,
        sender_wallet: tip.sender_wallet,
        amount: tip.amount.toString(),
        message: tip.message,
        created_at: tip.created_at,
      })),
    })
  } catch (error) {
    console.error('Failed to get tip link tips:', error)
    return c.json({ error: 'Failed to get tips' }, 500)
  }
})

app.delete('/api/tip-links/:linkId', async (c) => {
  try {
    const linkId = parseInt(c.req.param('linkId'))

    if (isNaN(linkId)) {
      return c.json({ error: 'Invalid link ID' }, 400)
    }

    const tipLink = await getTipLinkByUuid(c.req.param('linkId'))
    if (!tipLink) {
      const numericLink = await getSql()`
        SELECT * FROM tip_links WHERE id = ${linkId}
      `
      if (!numericLink || numericLink.length === 0) {
        return c.json({ error: 'Tip link not found' }, 404)
      }
      await deactivateTipLinkById(linkId)
    } else {
      await deactivateTipLinkById(tipLink.id)
    }

    return c.json({
      success: true,
      message: 'Tip link deactivated',
    })
  } catch (error) {
    console.error('Failed to deactivate tip link:', error)
    return c.json({ error: 'Failed to deactivate tip link' }, 500)
  }
})

app.patch('/api/tip-links/:linkId/toggle', async (c) => {
  try {
    const linkId = parseInt(c.req.param('linkId'))

    if (isNaN(linkId)) {
      return c.json({ error: 'Invalid link ID' }, 400)
    }

    const isActive = await toggleTipLinkActive(linkId)

    return c.json({
      success: true,
      data: { is_active: isActive },
      message: isActive ? 'Tip link activated' : 'Tip link deactivated',
    })
  } catch (error) {
    console.error('Failed to toggle tip link:', error)
    return c.json({ error: 'Failed to toggle tip link' }, 500)
  }
})

app.get('/api/tips/:wallet', async (c) => {
  try {
    const wallet = c.req.param('wallet')

    if (!wallet) {
      return c.json({ error: 'Wallet address is required' }, 400)
    }

    const streamer = await getStreamerByWallet(wallet)
    if (!streamer) {
      return c.json({ error: 'Streamer not found' }, 404)
    }

    const tips = await getTipsByStreamerId(streamer.id)

    return c.json({
      success: true,
      data: tips,
    })
  } catch (error) {
    console.error('Failed to get tips:', error)
    return c.json({ error: 'Failed to get tips' }, 500)
  }
})

app.get('/api/tips/leaderboard/:wallet', async (c) => {
  try {
    const wallet = c.req.param('wallet')
    const limitParam = c.req.query('limit')
    const limit = limitParam ? parseInt(limitParam) : 10

    if (!wallet) {
      return c.json({ error: 'Wallet address is required' }, 400)
    }

    const streamer = await getStreamerByWallet(wallet)
    if (!streamer) {
      return c.json({ error: 'Streamer not found' }, 404)
    }

    const leaderboard = await getStreamerLeaderboard(streamer.id, limit)

    return c.json({
      success: true,
      data: leaderboard.map(entry => ({
        sender_username: entry.sender_username,
        total_amount: entry.total_amount.toString(),
        tip_count: entry.tip_count.toString(),
      })),
    })
  } catch (error) {
    console.error('Failed to get leaderboard:', error)
    return c.json({ error: 'Failed to get leaderboard' }, 500)
  }
})

app.get('/api/streamer/dashboard/:wallet', async (c) => {
  try {
    const wallet = c.req.param('wallet')

    if (!wallet) {
      return c.json({ error: 'Wallet address is required' }, 400)
    }

    const streamer = await getStreamerByWallet(wallet)
    if (!streamer) {
      return c.json({ error: 'Streamer not found' }, 404)
    }

    const dashboard = await getStreamerDashboardStats(streamer.id)

    return c.json({
      success: true,
      data: {
        streamer: {
          id: streamer.id,
          wallet_address: streamer.wallet_address,
          username: streamer.username,
          onchain_registered: streamer.onchain_registered,
        },
        ...dashboard,
      },
    })
  } catch (error) {
    console.error('Failed to get dashboard:', error)
    return c.json({ error: 'Failed to get dashboard' }, 500)
  }
})

app.get('/api/creators', async (c) => {
  try {
    const limitParam = c.req.query('limit')
    const offsetParam = c.req.query('offset')
    const limit = limitParam ? parseInt(limitParam) : 50
    const offset = offsetParam ? parseInt(offsetParam) : 0

    const creators = await getAllStreamersWithStats(limit, offset)

    return c.json({
      success: true,
      data: creators.map(creator => ({
        username: creator.username,
        wallet_address: creator.wallet_address,
        total_tips: Number(creator.total_tips),
        total_amount: creator.total_amount.toString(),
        streams: [],
      })),
    })
  } catch (error) {
    console.error('Failed to get creators:', error)
    return c.json({ error: 'Failed to get creators' }, 500)
  }
})

app.get('/api/creators/:username', async (c) => {
  try {
    const username = c.req.param('username')

    if (!username) {
      return c.json({ error: 'Username is required' }, 400)
    }

    const creator = await getCreatorProfileByUsername(username)
    if (!creator) {
      return c.json({ error: 'Creator not found' }, 404)
    }

    return c.json({
      success: true,
      data: {
        streamer: {
          id: creator.id,
          wallet_address: creator.wallet_address,
          username: creator.username,
          onchain_registered: creator.onchain_registered,
          created_at: creator.created_at,
          updated_at: creator.updated_at,
        },
        username: creator.username,
        wallet_address: creator.wallet_address,
        total_tips: creator.total_tips,
        total_amount: creator.total_amount,
        tip_links: creator.tip_links,
      },
    })
  } catch (error) {
    console.error('Failed to get creator profile:', error)
    return c.json({ error: 'Failed to get creator profile' }, 500)
  }
})

async function startServer() {
  console.log('Initializing database...')
  await ensureDatabaseExists()
  console.log('Database ready.')
  
  console.log('Creating streamers table...')
  await createStreamersTable()
  console.log('Streamers table ready.')

  console.log('Creating tips tables...')
  await createTipsTable()
  console.log('Tips tables ready.')

  const relayerPrivateKey = process.env.RELAYER_PRIVATE_KEY
  const rpcUrl = process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com'
  
  if (relayerPrivateKey && relayerPrivateKey !== 'your-relayer-private-key-here') {
    console.log('Initializing relayer...')
    relayer = new RelayerService(rpcUrl, relayerPrivateKey, tipjarIdl as any)
    await relayer.initialize()
    console.log('Relayer initialized and ready.')
    
    const program = relayer.getProgram()
    const connection = relayer.getConnection()
    if (program) {
      console.log('Starting indexer...')
      startIndexer(connection, program)
      console.log('Indexer started.')
    }
  } else {
    console.log('⚠️  RELAYER_PRIVATE_KEY not set. On-chain registration disabled.')
    console.log('   Set RELAYER_PRIVATE_KEY in .env to enable gasless registration.')
  }

  const port = parseInt(process.env.PORT || '3001')
  
  startWebSocketServer()
  
  console.log(`🚀 API server running at http://localhost:${port}`)
}

startServer().catch((error) => {
  console.error('Failed to start server:', error)
  process.exit(1)
})

export default {
  port: process.env.PORT || 3001,
  fetch: app.fetch,
}
