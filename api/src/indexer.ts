import { Connection, PublicKey } from '@solana/web3.js'
import { Program } from '@coral-xyz/anchor'
import bs58 from 'bs58'
import { getTipByTxSignature, insertTip, getStreamerByWallet, getTipByUuid } from './db'
import { broadcastTipEvent } from './ws-server'

const TIP_RECORD_DISCRIMINATOR = Buffer.from([43, 243, 62, 130, 183, 4, 81, 185])
const STREAMER_DISCRIMINATOR = Buffer.from([164, 41, 172, 136, 240, 123, 100, 204])
const POLL_INTERVAL_MS = parseInt(process.env.POLL_INTERVAL_MS || '10000', 10)
const PROGRAM_ID = new PublicKey('FHSix5nNEekk74UVScwsVtMffp9d8PriC7KjUoR3cL7h')

export class Indexer {
  private connection: Connection
  private program: Program
  private programId: PublicKey
  private isRunning: boolean = false
  private getTipByTxSignatureFn: typeof getTipByTxSignature
  private insertTipFn: typeof insertTip
  private getStreamerByWalletFn: typeof getStreamerByWallet
  private streamerAuthorityCache: Map<string, string> = new Map()

  constructor(
    connection: Connection,
    program: Program,
    dbFunctions: {
      getTipByTxSignature: typeof getTipByTxSignature
      insertTip: typeof insertTip
      getStreamerByWallet: typeof getStreamerByWallet
    }
  ) {
    this.connection = connection
    this.program = program
    this.programId = PROGRAM_ID
    this.getTipByTxSignatureFn = dbFunctions.getTipByTxSignature
    this.insertTipFn = dbFunctions.insertTip
    this.getStreamerByWalletFn = dbFunctions.getStreamerByWallet
  }

  start(): void {
    if (this.isRunning) {
      console.log('Indexer already running')
      return
    }
    this.isRunning = true
    console.log('Starting indexer...')
    this.pollLoop()
  }

  stop(): void {
    this.isRunning = false
    console.log('Indexer stopped')
  }

  private async pollLoop(): Promise<void> {
    while (this.isRunning) {
      try {
        await this.poll()
      } catch (error) {
        console.error('Indexer poll error:', error)
      }
      await this.sleep(POLL_INTERVAL_MS)
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  private async getStreamerAuthority(streamerPda: PublicKey): Promise<string | null> {
    const cached = this.streamerAuthorityCache.get(streamerPda.toBase58())
    if (cached) return cached

    try {
      const accountInfo = await this.connection.getAccountInfo(streamerPda)
      if (!accountInfo) return null

      const authority = this.parseStreamerAuthority(accountInfo.data)
      if (authority) {
        this.streamerAuthorityCache.set(streamerPda.toBase58(), authority)
      }
      return authority
    } catch (error) {
      console.error(`Failed to fetch streamer account ${streamerPda.toBase58()}:`, error)
      return null
    }
  }

  private parseStreamerAuthority(data: Buffer): string | null {
    try {
      let offset = 8
      const usernameLen = data.readUInt32LE(offset)
      offset += 4 + usernameLen
      const authority = new PublicKey(data.slice(offset, offset + 32)).toBase58()
      return authority
    } catch (error) {
      console.error('Failed to parse Streamer authority:', error)
      return null
    }
  }

  async poll(): Promise<void> {
    const accounts = await this.connection.getProgramAccounts(
      PROGRAM_ID,
      {
        filters: [
          {
            memcmp: {
              offset: 0,
              bytes: bs58.encode(TIP_RECORD_DISCRIMINATOR),
            },
          },
        ],
      }
    )

    for (const account of accounts) {
      try {
        const tipData = this.parseTipRecord(account.account.data, account.pubkey)
        if (!tipData) continue

        const existingTip = await this.getTipByTxSignatureFn(tipData.tipUuidHex)
        if (existingTip) continue

        const streamerAuthority = await this.getStreamerAuthority(tipData.streamerPda)
        if (!streamerAuthority) {
          console.log(`Could not fetch streamer authority for PDA: ${tipData.streamerPda.toBase58()}`)
          continue
        }

        const streamer = await this.getStreamerByWalletFn(streamerAuthority)
        if (!streamer) {
          console.log(`Streamer not found for wallet: ${streamerAuthority}`)
          continue
        }

        const insertedTip = await this.insertTipFn(
          streamer.id,
          tipData.tipUuid,
          tipData.tipLinkId,
          tipData.senderUsername,
          tipData.sender,
          tipData.amount,
          tipData.message,
          'support',
          tipData.tipUuidHex
        )

        console.log(`Indexed tip: ${tipData.tipUuid} from ${tipData.senderUsername} to ${streamer.username}`)

        if (tipData.tipLinkId) {
          broadcastTipEvent(tipData.tipLinkId, insertedTip)
        }
      } catch (error) {
        console.error(`Failed to parse/index tip account ${account.pubkey.toBase58()}:`, error)
      }
    }
  }

  private parseTipRecord(data: Buffer, pubkey: PublicKey): {
    streamerPda: PublicKey
    senderUsername: string
    message: string | null
    amount: string
    tipUuid: string
    tipUuidHex: string
    timestamp: number
    sender: string
    tipLinkId: string | null
    bump: number
  } | null {
    try {
      let offset = 8

      if (offset + 32 > data.length) {
        console.warn('Insufficient data for streamer PDA, skipping old format')
        return null
      }
      const streamerPda = new PublicKey(data.slice(offset, offset + 32))
      offset += 32

      if (offset + 4 > data.length) {
        console.warn('Insufficient data for sender_username length, skipping old format')
        return null
      }
      const senderUsernameLen = data.readUInt32LE(offset)
      offset += 4

      if (offset + senderUsernameLen > data.length) {
        console.warn('Insufficient data for sender_username, skipping old format')
        return null
      }
      const senderUsername = data.slice(offset, offset + senderUsernameLen).toString('utf-8')
      offset += senderUsernameLen

      if (offset + 1 > data.length) {
        console.warn('Insufficient data for message flag, skipping old format')
        return null
      }
      const hasMessage = data.readUInt8(offset)
      offset += 1
      let message: string | null = null
      if (hasMessage === 1) {
        if (offset + 4 > data.length) {
          console.warn('Insufficient data for message length, skipping old format')
          return null
        }
        const messageLen = data.readUInt32LE(offset)
        offset += 4
        if (offset + messageLen > data.length) {
          console.warn('Insufficient data for message, skipping old format')
          return null
        }
        message = data.slice(offset, offset + messageLen).toString('utf-8')
        offset += messageLen
      }

      if (offset + 8 > data.length) {
        console.warn('Insufficient data for amount, skipping old format')
        return null
      }
      const amount = data.readBigUInt64LE(offset).toString()
      offset += 8

      if (offset + 16 > data.length) {
        console.warn('Insufficient data for tip_uuid, skipping old format')
        return null
      }
      const tipUuidBytes = data.slice(offset, offset + 16)
      offset += 16
      const tipUuid = this.uuidBytesToString(tipUuidBytes)
      const tipUuidHex = tipUuidBytes.toString('hex')

      let tipLinkId: string | null = null
      if (offset + 1 <= data.length) {
        const hasTipLinkId = data.readUInt8(offset)
        offset += 1
        if (hasTipLinkId === 1) {
          if (offset + 16 > data.length) {
            console.warn('Insufficient data for tip_link_id, skipping old format')
            return null
          }
          const tipLinkIdBytes = data.slice(offset, offset + 16)
          offset += 16
          tipLinkId = this.uuidBytesToString(tipLinkIdBytes)
        }
      } else {
        console.warn('No tip_link_id field, old contract version')
      }

      if (offset + 8 > data.length) {
        console.warn('Insufficient data for timestamp, skipping old format')
        return null
      }
      const timestamp = Number(data.readBigInt64LE(offset))
      offset += 8

      if (offset + 32 > data.length) {
        console.warn('Insufficient data for sender, skipping old format')
        return null
      }
      const sender = new PublicKey(data.slice(offset, offset + 32)).toBase58()
      offset += 32

      if (offset + 1 > data.length) {
        console.warn('Insufficient data for bump, skipping old format')
        return null
      }
      const bump = data.readUInt8(offset)

      return {
        streamerPda,
        senderUsername,
        message,
        amount,
        tipUuid,
        tipUuidHex,
        timestamp,
        sender,
        tipLinkId,
        bump,
      }
    } catch (error) {
      console.error('Failed to parse TipRecord:', error)
      return null
    }
  }

  private uuidBytesToString(bytes: Buffer): string {
    const hex = bytes.toString('hex')
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`
  }
}

export function startIndexer(connection: Connection, program: Program): Indexer {
  const indexer = new Indexer(connection, program, {
    getTipByTxSignature,
    insertTip,
    getStreamerByWallet,
  })
  indexer.start()
  return indexer
}
