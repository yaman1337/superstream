//! Superstream TipJar Program
use anchor_lang::prelude::*;
use anchor_spl::associated_token::AssociatedToken;
use anchor_spl::token::{self, Mint, Token, TokenAccount, Transfer};

declare_id!("FHSix5nNEekk74UVScwsVtMffp9d8PriC7KjUoR3cL7h");

#[program]
pub mod tipjar {
    use super::*;

    pub fn register_streamer(ctx: Context<RegisterStreamer>, username: String) -> Result<()> {
        register_streamer_handler(ctx, username)
    }

    pub fn register_streamer_by_relayer(
        ctx: Context<RegisterStreamerByRelayer>,
        username: String,
    ) -> Result<()> {
        register_streamer_by_relayer_handler(ctx, username)
    }

    pub fn send_tip(
        ctx: Context<SendTip>,
        sender_username: String,
        message: Option<String>,
        tip_uuid: [u8; 16],
        tip_link_id: Option<[u8; 16]>,
        amount: u64,
    ) -> Result<()> {
        send_tip_handler(ctx, sender_username, message, tip_uuid, tip_link_id, amount)
    }

    pub fn update_streamer_authority(ctx: Context<UpdateStreamerAuthority>) -> Result<()> {
        update_streamer_authority_handler(ctx)
    }
}

#[error_code]
pub enum TipJarError {
    #[msg("Username too long, maximum 50 characters allowed")]
    UsernameTooLong,
    #[msg("Message too long, maximum 280 characters allowed")]
    MessageTooLong,
    #[msg("Invalid tip amount, must be greater than 0")]
    InvalidTipAmount,
    #[msg("Username cannot be empty")]
    UsernameEmpty,
    #[msg("Invalid authority, must be the streamer")]
    InvalidAuthority,
    #[msg("Invalid USDC mint")]
    InvalidUsdcMint,
    #[msg("Username is already taken")]
    UsernameAlreadyTaken,
    #[msg("You cannot tip yourself")]
    CannotTipYourself,
}

pub const MAX_USERNAME_LENGTH: usize = 50;
pub const MAX_MESSAGE_LENGTH: usize = 280;
pub const TIP_UUID_SIZE: usize = 16;
pub const STREAMER_SEED: &[u8] = b"streamer";
pub const TIP_RECORD_SEED: &[u8] = b"tip";
pub const USERNAME_SEED: &[u8] = b"username";

// USDC Mint addresses
// Mainnet USDC: EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v
// Devnet mock USDC: 4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU
// Your test token: GfKE9HhkKTSY2sAQJsvRx8Tyz3AQ8naC9vQCsyHp7jRM
#[cfg(feature = "mainnet-build")]
pub const USDC_MINT: &str = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

#[cfg(not(feature = "mainnet-build"))]
pub const USDC_MINT: &str = "GfKE9HhkKTSY2sAQJsvRx8Tyz3AQ8naC9vQCsyHp7jRM";

#[account]
pub struct Streamer {
    pub username: String,
    pub authority: Pubkey,
    pub tips_received: u64,
    pub total_amount_received: u64,
    pub registered_at: i64,
    pub bump: u8,
}

impl Streamer {
    pub fn space(username_len: usize) -> usize {
        8 + 4 + username_len + 32 + 8 + 8 + 8 + 1
    }
}

#[account]
pub struct UsernameRecord {
    pub authority: Pubkey,
    pub bump: u8,
}

impl UsernameRecord {
    pub fn space() -> usize {
        8 + 32 + 1
    }
}

#[account]
pub struct TipRecord {
    pub streamer: Pubkey,
    pub sender_username: String,
    pub message: Option<String>,
    pub amount: u64,
    pub tip_uuid: [u8; TIP_UUID_SIZE],
    pub tip_link_id: Option<[u8; TIP_UUID_SIZE]>,
    pub timestamp: i64,
    pub sender: Pubkey,
    pub bump: u8,
}

impl TipRecord {
    pub fn space(sender_username_len: usize, message_len: usize) -> usize {
        8 + 32
            + 4
            + sender_username_len
            + 1
            + (4 + message_len)
            + 8
            + TIP_UUID_SIZE
            + 1
            + TIP_UUID_SIZE
            + 8
            + 32
            + 1
    }
}

#[derive(Accounts)]
#[instruction(username: String)]
pub struct RegisterStreamer<'info> {
    #[account(
        init,
        payer = payer,
        space = Streamer::space(username.len()),
        seeds = [STREAMER_SEED, username.as_bytes(), payer.key().as_ref()],
        bump
    )]
    pub streamer: Account<'info, Streamer>,
    #[account(
        init,
        payer = payer,
        space = UsernameRecord::space(),
        seeds = [USERNAME_SEED, username.as_bytes()],
        bump
    )]
    pub username_record: Account<'info, UsernameRecord>,
    #[account(mut)]
    pub payer: Signer<'info>,
    pub system_program: Program<'info, System>,
}

pub fn register_streamer_handler(ctx: Context<RegisterStreamer>, username: String) -> Result<()> {
    let streamer = &mut ctx.accounts.streamer;
    let username_record = &mut ctx.accounts.username_record;
    let clock = Clock::get()?;
    require!(
        username.len() <= MAX_USERNAME_LENGTH,
        TipJarError::UsernameTooLong
    );
    require!(!username.is_empty(), TipJarError::UsernameEmpty);
    streamer.username = username.clone();
    streamer.authority = ctx.accounts.payer.key();
    streamer.tips_received = 0;
    streamer.total_amount_received = 0;
    streamer.registered_at = clock.unix_timestamp;
    streamer.bump = ctx.bumps.streamer;
    username_record.authority = ctx.accounts.payer.key();
    username_record.bump = ctx.bumps.username_record;
    msg!("Streamer registered: {}", streamer.username);
    Ok(())
}

#[derive(Accounts)]
#[instruction(username: String)]
pub struct RegisterStreamerByRelayer<'info> {
    #[account(
        init,
        payer = payer,
        space = Streamer::space(username.len()),
        seeds = [STREAMER_SEED, username.as_bytes(), authority.key().as_ref()],
        bump
    )]
    pub streamer: Account<'info, Streamer>,
    #[account(
        init,
        payer = payer,
        space = UsernameRecord::space(),
        seeds = [USERNAME_SEED, username.as_bytes()],
        bump
    )]
    pub username_record: Account<'info, UsernameRecord>,
    /// CHECK: The streamer's authority wallet - becomes the owner of the streamer account
    pub authority: UncheckedAccount<'info>,
    #[account(mut)]
    pub payer: Signer<'info>,
    pub system_program: Program<'info, System>,
}

pub fn register_streamer_by_relayer_handler(
    ctx: Context<RegisterStreamerByRelayer>,
    username: String,
) -> Result<()> {
    let streamer = &mut ctx.accounts.streamer;
    let username_record = &mut ctx.accounts.username_record;
    let clock = Clock::get()?;

    require!(
        username.len() <= MAX_USERNAME_LENGTH,
        TipJarError::UsernameTooLong
    );
    require!(!username.is_empty(), TipJarError::UsernameEmpty);

    streamer.username = username.clone();
    streamer.authority = ctx.accounts.authority.key();
    streamer.tips_received = 0;
    streamer.total_amount_received = 0;
    streamer.registered_at = clock.unix_timestamp;
    streamer.bump = ctx.bumps.streamer;

    username_record.authority = ctx.accounts.authority.key();
    username_record.bump = ctx.bumps.username_record;

    msg!(
        "Streamer registered by relayer: {} (authority: {})",
        streamer.username,
        streamer.authority
    );
    Ok(())
}

#[derive(Accounts)]
#[instruction(sender_username: String, message: Option<String>, tip_uuid: [u8; TIP_UUID_SIZE], tip_link_id: Option<[u8; TIP_UUID_SIZE]>)]
pub struct SendTip<'info> {
    #[account(
        mut,
        seeds = [STREAMER_SEED, streamer.username.as_bytes(), streamer.authority.as_ref()],
        bump = streamer.bump,
        constraint = streamer.authority == streamer_authority.key() @ TipJarError::InvalidAuthority
    )]
    pub streamer: Account<'info, Streamer>,
    /// CHECK: The streamer's authority wallet - used to derive recipient ATA
    pub streamer_authority: UncheckedAccount<'info>,
    #[account(
        init,
        payer = sender,
        space = TipRecord::space(sender_username.len(), message.as_ref().map_or(0, |m| m.len())),
        seeds = [TIP_RECORD_SEED, streamer.key().as_ref(), tip_uuid.as_ref(), sender.key().as_ref()],
        bump
    )]
    pub tip_record: Account<'info, TipRecord>,
    /// CHECK: Recipient's USDC token account (ATA). Created client-side via create_idempotent.
    #[account(mut)]
    pub recipient_token_account: UncheckedAccount<'info>,
    #[account(mut, constraint = sender_token_account.mint == usdc_mint.key())]
    pub sender_token_account: Account<'info, TokenAccount>,
    #[account(mut)]
    pub sender: Signer<'info>,
    pub usdc_mint: Account<'info, Mint>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

pub fn send_tip_handler(
    ctx: Context<SendTip>,
    sender_username: String,
    message: Option<String>,
    tip_uuid: [u8; TIP_UUID_SIZE],
    tip_link_id: Option<[u8; TIP_UUID_SIZE]>,
    amount: u64,
) -> Result<()> {
    let streamer = &mut ctx.accounts.streamer;
    let clock = Clock::get()?;

    // Validate USDC mint
    let usdc_mint_pubkey = Pubkey::from_str_const(USDC_MINT);
    require!(
        ctx.accounts.usdc_mint.key() == usdc_mint_pubkey,
        TipJarError::InvalidUsdcMint
    );

    // Prevent self-tipping
    require!(
        ctx.accounts.sender.key() != streamer.authority,
        TipJarError::CannotTipYourself
    );

    require!(!sender_username.is_empty(), TipJarError::UsernameEmpty);
    require!(
        sender_username.len() <= MAX_USERNAME_LENGTH,
        TipJarError::UsernameTooLong
    );
    if let Some(ref msg) = message {
        require!(msg.len() <= MAX_MESSAGE_LENGTH, TipJarError::MessageTooLong);
    }
    require!(amount > 0, TipJarError::InvalidTipAmount);

    // Note: ATA creation is handled client-side via createIdempotent instruction
    // This is the production standard - programs don't create ATAs via CPI

    let transfer_instruction = Transfer {
        from: ctx.accounts.sender_token_account.to_account_info(),
        to: ctx.accounts.recipient_token_account.to_account_info(),
        authority: ctx.accounts.sender.to_account_info(),
    };
    let cpi_ctx = CpiContext::new(
        ctx.accounts.token_program.to_account_info(),
        transfer_instruction,
    );
    token::transfer(cpi_ctx, amount)?;

    let tip_record = &mut ctx.accounts.tip_record;
    tip_record.streamer = streamer.key();
    tip_record.sender_username = sender_username.clone();
    tip_record.message = message;
    tip_record.amount = amount;
    tip_record.tip_uuid = tip_uuid;
    tip_record.tip_link_id = tip_link_id;
    tip_record.timestamp = clock.unix_timestamp;
    tip_record.sender = ctx.accounts.sender.key();
    tip_record.bump = ctx.bumps.tip_record;

    streamer.tips_received = streamer.tips_received.checked_add(1).unwrap();
    streamer.total_amount_received = streamer.total_amount_received.checked_add(amount).unwrap();
    msg!("Tip sent successfully! Amount: {}", amount);
    Ok(())
}

#[derive(Accounts)]
pub struct UpdateStreamerAuthority<'info> {
    #[account(
        mut,
        seeds = [STREAMER_SEED, streamer.username.as_bytes(), streamer.authority.as_ref()],
        bump = streamer.bump,
        constraint = streamer.authority == authority.key() @ TipJarError::InvalidAuthority
    )]
    pub streamer: Account<'info, Streamer>,
    pub authority: Signer<'info>,
    /// CHECK: Only the pubkey is needed
    pub new_authority: UncheckedAccount<'info>,
}

pub fn update_streamer_authority_handler(ctx: Context<UpdateStreamerAuthority>) -> Result<()> {
    let streamer = &mut ctx.accounts.streamer;
    streamer.authority = ctx.accounts.new_authority.key();
    msg!("Authority updated for streamer: {}", streamer.username);
    Ok(())
}
