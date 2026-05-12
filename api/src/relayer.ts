import { Connection, Keypair, PublicKey } from '@solana/web3.js'
import { Program, AnchorProvider, Idl } from '@coral-xyz/anchor'
import bs58 from 'bs58'
import { updateStreamerOnchainRegistered, getStreamerByWallet, getStreamerByUsername, sql } from './db'
import type { Streamer } from './db'

const PROGRAM_ID = new PublicKey('FHSix5nNEekk74UVScwsVtMffp9d8PriC7KjUoR3cL7h')
const STREAMER_SEED = Buffer.from('streamer')
const USERNAME_SEED = Buffer.from('username')

export interface RegisterStreamerByRelayerParams {
  username: string
  streamerWallet: string
}

export class RelayerService {
  private connection: Connection
  private relayerKeypair: Keypair
  private program: Program | null = null
  private idl: Idl

  constructor(rpcUrl: string, relayerPrivateKey: string, idl: Idl) {
    this.connection = new Connection(rpcUrl, 'confirmed')
    this.relayerKeypair = Keypair.fromSecretKey(bs58.decode(relayerPrivateKey))
    this.idl = idl
  }

  getConnection(): Connection {
    return this.connection
  }

  getProgram(): Program | null {
    return this.program
  }

  async initialize(): Promise<void> {
    const wallet = {
      publicKey: this.relayerKeypair.publicKey,
      signTransaction: async (tx: any) => {
        tx.partialSign(this.relayerKeypair)
        return tx
      },
      signAllTransactions: async (txs: any[]) => {
        return txs.map((tx) => {
          tx.partialSign(this.relayerKeypair)
          return tx
        })
      },
    }
    const provider = new AnchorProvider(
      this.connection,
      wallet as any,
      { commitment: 'confirmed' }
    )
    this.program = new Program(this.idl as any, provider)
  }

  async checkStreamerExists(params: RegisterStreamerByRelayerParams): Promise<boolean> {
    if (!this.program) {
      throw new Error('Relayer not initialized. Call initialize() first.')
    }

    const streamerPubkey = new PublicKey(params.streamerWallet)
    const [streamerPda] = PublicKey.findProgramAddressSync(
      [STREAMER_SEED, Buffer.from(params.username), streamerPubkey.toBuffer()],
      this.program.programId
    )

    const accountInfo = await this.connection.getAccountInfo(streamerPda)
    return accountInfo !== null
  }

  async checkUsernameAvailable(username: string): Promise<boolean> {
    if (!this.program) {
      throw new Error('Relayer not initialized. Call initialize() first.')
    }

    const [usernameRecordPda] = PublicKey.findProgramAddressSync(
      [USERNAME_SEED, Buffer.from(username)],
      this.program.programId
    )

    const accountInfo = await this.connection.getAccountInfo(usernameRecordPda)
    return accountInfo === null
  }

  async registerStreamerByRelayer(params: RegisterStreamerByRelayerParams): Promise<string> {
    if (!this.program) {
      throw new Error('Relayer not initialized. Call initialize() first.')
    }

    const streamerPubkey = new PublicKey(params.streamerWallet)
    const [streamerPda] = PublicKey.findProgramAddressSync(
      [STREAMER_SEED, Buffer.from(params.username), streamerPubkey.toBuffer()],
      this.program.programId
    )

    const [usernameRecordPda] = PublicKey.findProgramAddressSync(
      [USERNAME_SEED, Buffer.from(params.username)],
      this.program.programId
    )

    const accountInfo = await this.connection.getAccountInfo(streamerPda)
    if (accountInfo !== null) {
      console.log(`Streamer ${params.username} already registered on-chain. Skipping registration.`)
      return 'already_registered'
    }

    try {
      const tx = await this.program.methods
        .registerStreamerByRelayer(params.username)
        .accounts({
          streamer: streamerPda,
          usernameRecord: usernameRecordPda,
          authority: streamerPubkey,
          payer: this.relayerKeypair.publicKey,
          systemProgram: PublicKey.default,
        })
        .rpc()

      console.log(`Streamer ${params.username} registered on-chain. Signature: ${tx}`)
      return tx
    } catch (error) {
      console.error('Failed to register streamer on-chain:', error)
      throw error
    }
  }

  async processPendingRegistrations(): Promise<void> {
    const pendingStreamers = await sql<Streamer[]>`
      SELECT * FROM streamers WHERE onchain_registered = false
    `
    
    for (const streamer of pendingStreamers) {
      try {
        const result = await this.registerStreamerByRelayer({
          username: streamer.username,
          streamerWallet: streamer.wallet_address,
        })
        await updateStreamerOnchainRegistered(streamer.id)
        if (result === 'already_registered') {
          console.log(`Streamer ${streamer.username} was already registered on-chain. Updated database.`)
        } else {
          console.log(`Registered streamer ${streamer.username} on-chain`)
        }
      } catch (error) {
        console.error(`Failed to register streamer ${streamer.username}:`, error)
      }
    }
  }
}
