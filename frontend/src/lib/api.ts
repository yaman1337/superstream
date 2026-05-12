import axios from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export interface Streamer {
  id: number;
  wallet_address: string;
  username: string;
  onchain_registered: boolean;
  created_at: string;
  updated_at: string;
}

export interface TipLink {
  id: number;
  streamer_id: number;
  link_uuid: string;
  name: string | null;
  tip_type: string;
  is_active: boolean;
  created_at: string;
}

export interface Tip {
  id: number;
  streamer_id: number;
  tip_uuid: string;
  tip_link_id: string | null;
  sender_username: string;
  sender_wallet: string | null;
  amount: string;
  message: string | null;
  tip_type: string;
  tx_signature: string;
  created_at: string;
}

export interface LeaderboardEntry {
  sender_username: string;
  total_amount: string;
  tip_count: string;
}

export interface PublicTipLink {
  id: number;
  uuid: string;
  name: string | null;
  tip_type: string;
  is_active: boolean;
  streamer_username: string;
  streamer_wallet: string;
  created_at: string;
}

export interface Stream {
  id: number;
  uuid: string;
  streamer_id: number;
  name: string;
  tip_type: string;
  goal_amount?: string;
  current_amount: string;
  is_active: boolean;
  is_live?: boolean;
  created_at: string;
}

export interface Creator {
  username: string;
  wallet_address: string;
  total_tips: number;
  total_amount: string;
  streams: Stream[];
}

export interface CreatorProfile {
  streamer: Streamer;
  total_tips: number;
  total_amount: string;
  tip_links: TipLink[];
}

export interface DashboardData {
  streamer: Streamer;
  total_tips: number;
  total_amount: string;
  recent_tips: Tip[];
  tip_links: TipLink[];
}

export async function registerStreamer(
  wallet_address: string,
  username: string,
  signature: string
): Promise<{ success: boolean; message: string; data: Streamer }> {
  const response = await api.post("/api/register-streamer", {
    wallet_address,
    username,
    signature,
  });
  return response.data;
}

export async function getStreamerByWallet(wallet: string): Promise<Streamer | null> {
  try {
    const response = await api.get<{ success: boolean; data: Streamer }>(`/api/streamer/wallet/${wallet}`);
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function getStreamerByUsername(username: string): Promise<Streamer | null> {
  try {
    const response = await api.get<{ success: boolean; data: Streamer }>(`/api/streamer/username/${username}`);
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function getTipLinks(wallet: string): Promise<TipLink[]> {
  try {
    const response = await api.get<{ success: boolean; data: TipLink[] }>(`/api/tip-links/by-wallet/${wallet}`);
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return [];
    }
    throw error;
  }
}

export async function createTipLink(wallet: string, name: string, tipType: string): Promise<TipLink> {
  const response = await api.post<{ success: boolean; data: TipLink }>("/api/tip-links", {
    streamer_wallet: wallet,
    name,
    tip_type: tipType,
  });
  return response.data.data;
}

export async function deleteTipLink(linkId: string): Promise<void> {
  await api.delete(`/api/tip-links/${linkId}`);
}

export async function toggleTipLinkActive(linkId: string): Promise<{ is_active: boolean }> {
  const response = await api.patch<{ success: boolean; data: { is_active: boolean } }>(`/api/tip-links/${linkId}/toggle`);
  return response.data.data;
}

export async function getTips(wallet: string): Promise<Tip[]> {
  try {
    const response = await api.get<{ success: boolean; data: Tip[] }>(`/api/tips/${wallet}`);
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return [];
    }
    throw error;
  }
}

export async function getLeaderboard(wallet: string, limit: number = 50): Promise<LeaderboardEntry[]> {
  try {
    const response = await api.get<{ success: boolean; data: LeaderboardEntry[] }>(`/api/tips/leaderboard/${wallet}`, {
      params: { limit },
    });
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return [];
    }
    throw error;
  }
}

export async function getDashboard(wallet: string): Promise<DashboardData | null> {
  try {
    const response = await api.get<{ success: boolean; data: DashboardData }>(`/api/streamer/dashboard/${wallet}`);
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function getPublicTipLink(uuid: string): Promise<PublicTipLink | null> {
  try {
    const response = await api.get<{ success: boolean; data: PublicTipLink }>(`/api/public/tip-link/${uuid}`);
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function getCreators(limit: number = 50, offset: number = 0): Promise<Creator[]> {
  try {
    const response = await api.get<{ success: boolean; data: Creator[] }>("/api/creators", {
      params: { limit, offset },
    });
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return [];
    }
    throw error;
  }
}

export async function getCreatorProfile(username: string): Promise<CreatorProfile | null> {
  try {
    const response = await api.get<{ success: boolean; data: CreatorProfile }>(`/api/creators/${username}`);
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function getPublicStream(uuid: string): Promise<(Stream & { streamer_username: string; streamer_wallet: string }) | null> {
  try {
    const response = await api.get<{ success: boolean; data: Stream & { streamer_username: string; streamer_wallet: string } }>(`/api/public/stream/${uuid}`);
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw error;
  }
}

export interface TipLinkTip {
  id: number;
  sender_username: string;
  sender_wallet: string | null;
  amount: string;
  message: string | null;
  created_at: string;
}

export interface TipLinkDetail extends TipLink {
  streamer_username: string;
  streamer_wallet: string;
  total_tips: number;
  total_amount: string;
}

export async function getTipLinkDetail(uuid: string): Promise<TipLinkDetail | null> {
  try {
    const response = await api.get<{ success: boolean; data: TipLinkDetail }>(`/api/tip-links/${uuid}`);
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function getTipLinkTips(uuid: string): Promise<TipLinkTip[]> {
  try {
    const response = await api.get<{ success: boolean; data: TipLinkTip[] }>(`/api/tip-links/${uuid}/tips`);
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return [];
    }
    throw error;
  }
}

export default api;
