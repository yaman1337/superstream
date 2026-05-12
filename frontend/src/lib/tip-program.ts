import { PublicKey, TransactionInstruction, Connection, Transaction } from "@solana/web3.js";
import { USDC_MINT } from "./solana-config";

export const PROGRAM_ID = new PublicKey("FHSix5nNEekk74UVScwsVtMffp9d8PriC7KjUoR3cL7h");

const SPL_ASSOCIATED_TOKEN_ACCOUNT_PROGRAM_ID = new PublicKey("ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL");
const SPL_TOKEN_PROGRAM_ID = new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA");

const DISCRIMINATORS = {
  sendTip: new Uint8Array([231, 88, 56, 242, 241, 6, 31, 59]),
};

const encoder = new TextEncoder();

function concatArrays(...arrays: Uint8Array[]): Uint8Array {
  const totalLength = arrays.reduce((sum, arr) => sum + arr.length, 0);
  const result = new Uint8Array(totalLength);
  let offset = 0;
  for (const arr of arrays) {
    result.set(arr, offset);
    offset += arr.length;
  }
  return result;
}

function serializeString(str: string): Uint8Array {
  const strBuf = encoder.encode(str);
  const lenBuf = new Uint8Array(4);
  new DataView(lenBuf.buffer).setUint32(0, strBuf.length, true);
  const result = new Uint8Array(4 + strBuf.length);
  result.set(lenBuf, 0);
  result.set(strBuf, 4);
  return result;
}

function serializeOptionString(str: string | null | undefined): Uint8Array {
  if (str && str.length > 0) {
    const strBuf = serializeString(str);
    const result = new Uint8Array(1 + strBuf.length);
    result[0] = 1;
    result.set(strBuf, 1);
    return result;
  }
  return new Uint8Array([0]);
}

function serializeOptionUuid(uuid: string | null | undefined): Uint8Array {
  if (uuid && uuid.length > 0) {
    const uuidBytes = uuid.replace(/-/g, '');
    const bytes = new Uint8Array(17);
    bytes[0] = 1;
    for (let i = 0; i < 16; i++) {
      bytes[i + 1] = parseInt(uuidBytes.substr(i * 2, 2), 16);
    }
    return bytes;
  }
  return new Uint8Array([0]);
}

function serializeU64(value: bigint): Uint8Array {
  const buf = new Uint8Array(8);
  new DataView(buf.buffer).setBigUint64(0, value, true);
  return buf;
}

export function getStreamerPDA(username: string, authority: PublicKey): PublicKey {
  const [pda] = PublicKey.findProgramAddressSync(
    [encoder.encode("streamer"), encoder.encode(username), authority.toBuffer()],
    PROGRAM_ID
  );
  return pda;
}

export function getTipRecordPDA(streamerPDA: PublicKey, tipUuid: Uint8Array, sender: PublicKey): PublicKey {
  const [pda] = PublicKey.findProgramAddressSync(
    [encoder.encode("tip"), streamerPDA.toBuffer(), tipUuid, sender.toBuffer()],
    PROGRAM_ID
  );
  return pda;
}

export function getATA(mint: PublicKey, owner: PublicKey): PublicKey {
  const [ata] = PublicKey.findProgramAddressSync(
    [owner.toBuffer(), SPL_TOKEN_PROGRAM_ID.toBuffer(), mint.toBuffer()],
    SPL_ASSOCIATED_TOKEN_ACCOUNT_PROGRAM_ID
  );
  return ata;
}

export function createATAIdempotentInstruction(payer: PublicKey, ata: PublicKey, owner: PublicKey, mint: PublicKey): TransactionInstruction {
  return new TransactionInstruction({
    keys: [
      { pubkey: payer, isSigner: true, isWritable: true },
      { pubkey: ata, isSigner: false, isWritable: true },
      { pubkey: owner, isSigner: false, isWritable: false },
      { pubkey: mint, isSigner: false, isWritable: false },
      { pubkey: PublicKey.default, isSigner: false, isWritable: false },
      { pubkey: SPL_TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
    ],
    programId: SPL_ASSOCIATED_TOKEN_ACCOUNT_PROGRAM_ID,
    data: Buffer.from([1]),
  });
}

export function generateTipUuid(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(16));
}

export interface SendTipParams {
  streamerUsername: string;
  streamerAuthority: PublicKey;
  senderUsername: string;
  sender: PublicKey;
  senderTokenAccount: PublicKey;
  amount: number;
  message?: string;
  tipUuid: Uint8Array;
  tipLinkId?: string;
}

export function createSendTipInstruction(params: SendTipParams): TransactionInstruction {
  const { streamerUsername, streamerAuthority, senderUsername, sender, senderTokenAccount, amount, message, tipUuid, tipLinkId } = params;

  const streamerPDA = getStreamerPDA(streamerUsername, streamerAuthority);
  const tipRecordPDA = getTipRecordPDA(streamerPDA, tipUuid, sender);
  const recipientATA = getATA(USDC_MINT, streamerAuthority);

  const amountBaseUnits = BigInt(Math.floor(amount * 1_000_000));

  const data = concatArrays(
    DISCRIMINATORS.sendTip,
    serializeString(senderUsername),
    serializeOptionString(message || null),
    tipUuid,
    serializeOptionUuid(tipLinkId || null),
    serializeU64(amountBaseUnits)
  );

  const keys = [
    { pubkey: streamerPDA, isSigner: false, isWritable: true },
    { pubkey: streamerAuthority, isSigner: false, isWritable: false },
    { pubkey: tipRecordPDA, isSigner: false, isWritable: true },
    { pubkey: recipientATA, isSigner: false, isWritable: true },
    { pubkey: senderTokenAccount, isSigner: false, isWritable: true },
    { pubkey: sender, isSigner: true, isWritable: true },
    { pubkey: USDC_MINT, isSigner: false, isWritable: false },
    { pubkey: SPL_TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
    { pubkey: PublicKey.default, isSigner: false, isWritable: false },
  ];

  return new TransactionInstruction({
    keys,
    programId: PROGRAM_ID,
    data: Buffer.from(data),
  });
}

export async function getSenderTokenAccount(connection: Connection, owner: PublicKey): Promise<PublicKey | null> {
  const tokenAccounts = await connection.getParsedTokenAccountsByOwner(owner, { mint: USDC_MINT });
  if (tokenAccounts.value.length === 0) {
    return null;
  }
  return tokenAccounts.value[0].pubkey;
}

export async function getUsdcBalance(connection: Connection, owner: PublicKey): Promise<number> {
  const tokenAccounts = await connection.getParsedTokenAccountsByOwner(owner, { mint: USDC_MINT });
  if (tokenAccounts.value.length === 0) {
    return 0;
  }
  return parseFloat(tokenAccounts.value[0].account.data.parsed.info.tokenAmount.uiAmount);
}

export function buildSendTipTransaction(params: SendTipParams & { recipientATA: PublicKey }): Transaction {
  const { streamerAuthority, sender, recipientATA } = params;

  const tx = new Transaction();

  const createATAIx = createATAIdempotentInstruction(sender, recipientATA, streamerAuthority, USDC_MINT);
  tx.add(createATAIx);

  const sendTipIx = createSendTipInstruction(params);
  tx.add(sendTipIx);

  return tx;
}

export function getExplorerUrl(signature: string, cluster: string = "devnet"): string {
  return `https://explorer.solana.com/tx/${signature}?cluster=${cluster}`;
}
