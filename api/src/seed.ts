import {
  ensureDatabaseExists,
  createStreamersTable,
  createTipsTable,
  getSql,
  getStreamerByUsername,
} from './db'

const mockStreamers = [
  {
    username: 'alice',
    wallet_address: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU',
  },
  {
    username: 'bobstream',
    wallet_address: '9WzDX4B2qPqZzoLmZtXpqD8zrNqxLSjFKh5xRtXhPQfR',
  },
  {
    username: 'cryptojane',
    wallet_address: '3sR4QZQDmVjQ3qXzJqZ5VQm8fPf6C8kL2Yh8X8KqRjCn',
  },
  {
    username: 'devmaster',
    wallet_address: '5Rw4QZQDmVjQ3qXzJqZ5VQm8fPf6C8kL2Yh8X8KqRjDn',
  },
  {
    username: 'streamking',
    wallet_address: '2Tx4QZQDmVjQ3qXzJqZ5VQm8fPf6C8kL2Yh8X8KqRjEn',
  },
  {
    username: 'ninjaGamer',
    wallet_address: '8Yx4QZQDmVjQ3qXzJqZ5VQm8fPf6C8kL2Yh8X8KqRjFn',
  },
]

const mockTipLinks = [
  { name: 'March Charity Stream', tip_type: 'livestream' },
  { name: 'Gaming Marathon', tip_type: 'livestream' },
  { name: 'Quick Tips', tip_type: 'support' },
  { name: 'Art Commission Fund', tip_type: 'support' },
]

const mockTipSenders = [
  'anonymous_gem',
  'crypto_enthusiast',
  'solana_whale',
  'degen_trader',
  'moon_boy',
  'diamond_hands',
  'rocket_ship',
  'lambo_soon',
  'wagmi_fam',
  'ngmi_dave',
]

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function randomAmount(): string {
  const amounts = [
    1_000_000,
    5_000_000,
    10_000_000,
    25_000_000,
    50_000_000,
    100_000_000,
    250_000_000,
    500_000_000,
  ]
  return randomChoice(amounts).toString()
}

async function seed() {
  console.log('Initializing database...')
  await ensureDatabaseExists()
  console.log('Database ready.')
  
  console.log('Creating streamers table...')
  await createStreamersTable()
  console.log('Streamers table ready.')

  console.log('Creating tips tables...')
  await createTipsTable()
  console.log('Tips tables ready.')

  const sql = getSql()

  console.log('\n--- Seeding Streamers ---')
  
  for (const streamer of mockStreamers) {
    const existing = await getStreamerByUsername(streamer.username)
    if (existing) {
      console.log(`  Streamer @${streamer.username} already exists, skipping...`)
      continue
    }

    const [inserted] = await sql`
      INSERT INTO streamers (wallet_address, username, signature, onchain_registered)
      VALUES (${streamer.wallet_address}, ${streamer.username}, ${'mock_signature_' + streamer.username}, true)
      RETURNING id, username
    `
    console.log(`  Created streamer @${inserted.username} (id: ${inserted.id})`)

    const tipLinksToCreate = Math.floor(Math.random() * 3) + 1
    const shuffledLinks = [...mockTipLinks].sort(() => Math.random() - 0.5)
    
    for (let i = 0; i < tipLinksToCreate; i++) {
      const linkData = shuffledLinks[i]
      const [tipLink] = await sql`
        INSERT INTO tip_links (streamer_id, link_uuid, name, tip_type, is_active)
        VALUES (${inserted.id}, ${crypto.randomUUID()}, ${linkData.name}, ${linkData.tip_type}, true)
        RETURNING id, name
      `
      console.log(`    Created tip link: "${tipLink.name}"`)
    }
  }

  console.log('\n--- Seeding Tips ---')

  const streamers = await sql<{ id: number; username: string }[]>`
    SELECT id, username FROM streamers
  `

  for (const streamer of streamers) {
    const tipCount = Math.floor(Math.random() * 50) + 10
    
    for (let i = 0; i < tipCount; i++) {
      const sender = randomChoice(mockTipSenders)
      const amount = randomAmount()
      const messages = [
        'Keep up the great work!',
        'Love your content!',
        null,
        'Best streamer ever!',
        null,
        'To the moon!',
        null,
        null,
        'You deserve this!',
        'From your biggest fan!',
      ]
      const message = randomChoice(messages)

      await sql`
        INSERT INTO tips (streamer_id, tip_uuid, tip_link_id, sender_username, sender_wallet, amount, message, tip_type, tx_signature)
        VALUES (
          ${streamer.id},
          ${crypto.randomUUID()},
          null,
          ${sender},
          null,
          ${amount},
          ${message},
          ${randomChoice(['support', 'livestream'])},
          ${'mock_tx_' + crypto.randomUUID()}
        )
      `
    }
    console.log(`  Created ${tipCount} tips for @${streamer.username}`)
  }

  console.log('\n--- Seeding Complete! ---\n')
  
  const stats = await sql<{ username: string; total_tips: bigint; total_amount: bigint }[]>`
    SELECT 
      s.username,
      COUNT(t.id) as total_tips,
      COALESCE(SUM(t.amount), 0) as total_amount
    FROM streamers s
    LEFT JOIN tips t ON s.id = t.streamer_id
    GROUP BY s.id, s.username
    ORDER BY total_amount DESC
  `

  console.log('Creator Stats:')
  console.log('─'.repeat(60))
  for (const stat of stats) {
    const usdAmount = Number(stat.total_amount) / 1_000_000
    console.log(`  @${stat.username.padEnd(15)} | ${String(stat.total_tips).padStart(3)} tips | $${usdAmount.toLocaleString()} USDC`)
  }
  console.log('─'.repeat(60))

  await sql.end()
  process.exit(0)
}

seed().catch((error) => {
  console.error('Seed failed:', error)
  process.exit(1)
})
