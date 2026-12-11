import { supabase } from '@/shared';

export interface HistoryItem {
  id: string;
  cafeId?: string;
  cafeName: string;
  branchName: string;
  location?: string;
  date: Date;
  type: string;
  amount: string;
  isReward: boolean;
}

export interface ProfileStats {
  coffees: number;
  rewards: number;
  pending: number;
  used: number;
}

export async function getCurrentSession() {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export function onAuthSessionChange(callback: (event: string, session: any) => void) {
  const { data: { subscription } } = supabase.auth.onAuthStateChange(callback);
  return () => subscription.unsubscribe();
}

export async function signOutSession() {
  await supabase.auth.signOut();
}

export async function fetchCustomerProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, phone')
    .eq('id', userId)
    .maybeSingle();

  if (error) return null;
  return data;
}

export async function loginCustomer(email: string, password: string) {
  const { data: res, error } = await supabase.functions.invoke('auth', {
    body: { action: 'login', email, password, appType: 'customer' },
  });
  if (error) throw error;
  if (res?.error) throw new Error(res.error);

  const session = res?.data?.session ?? null;
  if (session) {
    await supabase.auth.setSession({
      access_token: session.access_token,
      refresh_token: session.refresh_token,
    });
  }
  return session;
}

export async function registerCustomer(params: {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  dob: string;
}) {
  const { email, password, fullName, phone, dob } = params;
  const { data: res, error } = await supabase.functions.invoke('auth', {
    body: {
      action: 'register',
      email,
      password,
      metadata: {
        full_name: fullName,
        phone,
        dob,
        privacy_accepted_at: new Date().toISOString(),
        privacy_policy_version: '2026-12-09',
      },
    },
  });
  if (error) throw error;
  if (res?.error) throw new Error(res.error);

  if (res?.data?.session) {
    await supabase.auth.setSession({
      access_token: res.data.session.access_token,
      refresh_token: res.data.session.refresh_token,
    });
    return res.data.session;
  }

  if (res?.data?.user) {
    const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (loginError) throw loginError;
    return loginData?.session ?? null;
  }

  return null;
}

/**
 * Fetches active (incomplete) digital punch cards for the customer,
 * joined with cafe details and per-cafe customer_code from cafe_customers.
 */
export async function fetchCustomerCards(customerId: string) {
  const { data, error } = await supabase
    .from('digital_cards')
    .select(`
      id,
      cafe_id,
      punch_count,
      is_completed,
      created_at,
      updated_at,
      cafes (
        name,
        logo_url,
        image_url,
        max_punches,
        branch_name,
        location,
        stamp_mode,
        calendar_duration_months,
        reward_title,
        promo_banner,
        promo_title,
        promo_image_url,
        cafe_customers (
          customer_code
        ),
        calendar_stamps (
          stamp_date
        )
      )
    `)
    .eq('customer_id', customerId)
    .eq('is_completed', false)
    .eq('cafes.cafe_customers.customer_id', customerId)
    .eq('cafes.calendar_stamps.customer_id', customerId);

  if (error) throw new Error(error.message);
  return data ?? [];
}

/**
 * Saves the customer's Expo push notification token on their profile.
 */
export async function saveCustomerPushToken(customerId: string, token: string) {
  await supabase
    .from('profiles')
    .update({ expo_push_token: token })
    .eq('id', customerId);
}

/**
 * Subscribes to realtime offer broadcasts so customers see live in-app banners.
 */
let offerSubCounter = 0;

export function subscribeToCafeOffers(onOffer: (offer: any) => void) {
  offerSubCounter += 1;
  const channel = supabase
    .channel(`cafe_offers_live_${offerSubCounter}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'cafe_offers',
      },
      (payload) => onOffer(payload.new)
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Fetches all cafe IDs that a customer belongs to via `cafe_customers`.
 */
export async function fetchVisitedCafeIds(customerId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('cafe_customers')
    .select('cafe_id')
    .eq('customer_id', customerId);

  if (error) return [];
  return (data ?? []).map((r: any) => r.cafe_id).filter(Boolean);
}

/**
 * Fetches offer notifications for cafes the customer belongs to (`cafe_customers`).
 */
export async function fetchCafeOffers(cafeId?: string, customerId?: string | null) {
  if (!customerId) return [];

  const visitedIds = await fetchVisitedCafeIds(customerId);
  if (visitedIds.length === 0) return [];
  if (cafeId && !visitedIds.includes(cafeId)) return [];

  let query = supabase
    .from('cafe_offers')
    .select('id, cafe_id, cafe_name, cafe_logo_url, title, message, image_url, created_at')
    .order('created_at', { ascending: false })
    .limit(50);

  if (cafeId) {
    query = query.eq('cafe_id', cafeId);
  } else {
    query = query.in('cafe_id', visitedIds);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data ?? [];
}

/**
 * Counts unread offer notifications for cafes the customer belongs to.
 */
export async function fetchUnreadOfferCount(
  sinceIso?: string | null,
  cafeId?: string,
  customerId?: string | null
): Promise<number> {
  if (!customerId) return 0;

  const visitedIds = await fetchVisitedCafeIds(customerId);
  if (visitedIds.length === 0) return 0;
  if (cafeId && !visitedIds.includes(cafeId)) return 0;

  let query = supabase
    .from('cafe_offers')
    .select('id', { count: 'exact', head: true });

  if (cafeId) {
    query = query.eq('cafe_id', cafeId);
  } else {
    query = query.in('cafe_id', visitedIds);
  }
  if (sinceIso) {
    query = query.gt('created_at', sinceIso);
  }

  const { count, error } = await query;
  if (error) return 0;
  return count ?? 0;
}

export const CAFES_PAGE_SIZE = 10;

/**
 * Fetches paginated active partner cafes with optional server-side search.
 */
export async function fetchActiveCafes(options?: {
  query?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = options?.page ?? 0;
  const pageSize = options?.pageSize ?? CAFES_PAGE_SIZE;
  const from = page * pageSize;
  const to = from + pageSize - 1;
  const trimmed = options?.query?.trim();

  let req = supabase
    .from('cafes')
    .select('id, name, branch_name, location, logo_url, image_url, reward_title, max_punches, stamp_mode, calendar_duration_months, public_code')
    .eq('is_active', true);

  if (trimmed) {
    const safe = trimmed.replace(/[%_,()]/g, ' ').trim();
    if (safe) {
      req = req.or(`name.ilike.%${safe}%,branch_name.ilike.%${safe}%,location.ilike.%${safe}%`);
    }
  }

  const { data, error } = await req
    .order('name', { ascending: true })
    .range(from, to);

  if (error) throw new Error(error.message);
  return {
    items: data ?? [],
    hasMore: (data?.length ?? 0) === pageSize,
  };
}

export interface ActiveScheme {
  id: string;
  title: string;
  target_type: 'all' | 'selected';
  expires_at: string;
  claimed: boolean;
}

/**
 * Fetches cafe details along with the customer's active punch card, available reward count, calendar stamps, and active 1-time schemes.
 */
export async function fetchCafeDetailsWithCard(cafeId: string, customerId: string) {
  const { data: cafeData } = await supabase
    .from('cafes')
    .select(`
      id,
      name,
      branch_name,
      location,
      logo_url,
      image_url,
      instagram_url,
      mobile_number,
      stamp_mode,
      max_punches,
      calendar_duration_months,
      reward_title,
      digital_cards (id, cafe_id, punch_count, is_completed, created_at, updated_at),
      rewards (id),
      cafe_customers (customer_code),
      calendar_stamps (id, stamp_date)
    `)
    .eq('id', cafeId)
    .eq('digital_cards.customer_id', customerId)
    .eq('digital_cards.is_completed', false)
    .eq('rewards.customer_id', customerId)
    .eq('rewards.status', 'AVAILABLE')
    .eq('cafe_customers.customer_id', customerId)
    .eq('calendar_stamps.customer_id', customerId)
    .maybeSingle();

  if (!cafeData) return null;

  const activeCard: any = cafeData.digital_cards?.[0] || null;
  if (activeCard) {
    activeCard.cafes = { max_punches: cafeData.max_punches };
  }

  // Fetch currently valid 1-time schemes for this cafe & check eligibility/claim status
  const nowIso = new Date().toISOString();
  const [schemesRes, claimsRes, targetsRes] = await Promise.all([
    supabase
      .from('cafe_schemes')
      .select('id, title, target_type, expires_at')
      .eq('cafe_id', cafeId)
      .eq('is_active', true)
      .gte('expires_at', nowIso)
      .order('created_at', { ascending: false }),
    supabase
      .from('scheme_claims')
      .select('scheme_id')
      .eq('cafe_id', cafeId)
      .eq('customer_id', customerId),
    supabase
      .from('scheme_targets')
      .select('scheme_id')
      .eq('customer_id', customerId),
  ]);

  const claimedSet = new Set((claimsRes.data ?? []).map((c: any) => c.scheme_id));
  const targetedSet = new Set((targetsRes.data ?? []).map((t: any) => t.scheme_id));

  const activeSchemes: ActiveScheme[] = (schemesRes.data ?? [])
    .filter((s: any) => s.target_type === 'all' || targetedSet.has(s.id))
    .map((s: any) => ({
      id: s.id,
      title: s.title,
      target_type: s.target_type,
      expires_at: s.expires_at,
      claimed: claimedSet.has(s.id),
    }));

  return {
    cafeDetails: cafeData,
    activeCard,
    calendarStamps: cafeData.calendar_stamps ?? [],
    rewardsCount: cafeData.rewards?.length || 0,
    activeSchemes,
  };
}

/**
 * Subscribes to realtime digital_cards, rewards, calendar_stamps, and scheme_claims updates for a customer at a cafe.
 */
export function subscribeToCustomerCafeUpdates(
  customerId: string,
  cafeId: string,
  onCardChange: (payload: any) => void,
  onRewardChange: (payload: any) => void,
  onCalendarStampChange?: (payload: any) => void,
  onSchemeClaimChange?: (payload: any) => void
) {
  const channel = supabase
    .channel(`customer_channel_${customerId}_${cafeId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'digital_cards',
        filter: `customer_id=eq.${customerId}`,
      },
      onCardChange
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'rewards',
        filter: `customer_id=eq.${customerId}`,
      },
      onRewardChange
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'calendar_stamps',
        filter: `customer_id=eq.${customerId}`,
      },
      (payload) => onCalendarStampChange?.(payload)
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'scheme_claims',
        filter: `customer_id=eq.${customerId}`,
      },
      (payload) => onSchemeClaimChange?.(payload)
    )
    .subscribe((status) => {
    });

  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Fetches summary punch and reward statistics for the customer profile screen.
 */
export async function fetchProfileStats(customerId: string): Promise<ProfileStats> {
  const [cardsRes, rewardsRes] = await Promise.all([
    supabase.from('digital_cards').select('punch_count').eq('customer_id', customerId),
    supabase.from('rewards').select('status').eq('customer_id', customerId),
  ]);

  let coffees = 0;
  cardsRes.data?.forEach((card: any) => {
    coffees += card.punch_count || 0;
  });

  const rewards = rewardsRes.data?.length || 0;
  const pending = rewardsRes.data?.filter((r: any) => r.status === 'AVAILABLE').length || 0;
  const used =
    rewardsRes.data?.filter((r: any) => r.status === 'USED' || r.status === 'REDEEMED').length || 0;

  return { coffees, rewards, pending, used };
}

/**
 * Fetches all rewards for the customer, with fallback ordering if created_at is absent.
 */
export async function fetchCustomerRewards(customerId: string) {
  const rewardCols = 'id, cafe_id, status, created_at, redeemed_at, cafes(name, logo_url, reward_title)';
  const { data, error } = await supabase
    .from('rewards')
    .select(rewardCols)
    .eq('customer_id', customerId)
    .order('created_at', { ascending: false });

  if (!error) return data ?? [];

  const { data: fallbackData, error: fallbackError } = await supabase
    .from('rewards')
    .select(rewardCols)
    .eq('customer_id', customerId);

  if (fallbackError) throw new Error(fallbackError.message);
  return fallbackData ?? [];
}

/**
 * Builds chronological punch and reward activity history for the customer.
 */
export async function fetchCustomerHistory(customerId: string): Promise<HistoryItem[]> {
  const [cardsRes, rewardsRes] = await Promise.all([
    supabase
      .from('digital_cards')
      .select('id, cafe_id, punch_count, updated_at, cafes(name, branch_name, location)')
      .eq('customer_id', customerId),
    supabase
      .from('rewards')
      .select('id, cafe_id, status, created_at, updated_at, cafes(name, branch_name, location)')
      .eq('customer_id', customerId),
  ]);

  const items: HistoryItem[] = [];

  cardsRes.data?.forEach((card: any) => {
    const punchCount = card.punch_count || 0;
    const baseDate = new Date(card.updated_at || Date.now());

    for (let i = 0; i < punchCount; i++) {
      items.push({
        id: `punch_${card.id}_${i}`,
        cafeId: card.cafe_id,
        cafeName: card.cafes?.name || 'Cafe',
        branchName: card.cafes?.branch_name || 'Main Branch',
        location: card.cafes?.location,
        date: new Date(baseDate.getTime() - i * 1000),
        type: 'Scanned for Punch',
        amount: '+1 Punch',
        isReward: false,
      });
    }
  });

  rewardsRes.data?.forEach((reward: any) => {
    const createdDate = new Date(reward.created_at || reward.updated_at || Date.now());
    items.push({
      id: `reward_earned_${reward.id}`,
      cafeId: reward.cafe_id,
      cafeName: reward.cafes?.name || 'Cafe',
      branchName: reward.cafes?.branch_name || 'Main Branch',
      location: reward.cafes?.location,
      date: createdDate,
      type: 'Earned Free Beverage',
      amount: 'Reward',
      isReward: true,
    });

    if (reward.status !== 'AVAILABLE') {
      items.push({
        id: `reward_used_${reward.id}`,
        cafeId: reward.cafe_id,
        cafeName: reward.cafes?.name || 'Cafe',
        branchName: reward.cafes?.branch_name || 'Main Branch',
        location: reward.cafes?.location,
        date: new Date(reward.updated_at || Date.now()),
        type: 'Redeemed Free Beverage',
        amount: 'Used',
        isReward: true,
      });
    }
  });

  items.sort((a, b) => b.date.getTime() - a.date.getTime());
  return items;
}

/**
 * Generates a fresh customer QR token for a given cafe.
 */
export async function refreshQrToken(cafeId: string): Promise<string> {
  const { data, error } = await supabase.functions.invoke('refresh-qr', {
    body: { cafe_id: cafeId },
  });

  if (error) throw error;
  if (data?.error) throw new Error(data.error);
  return data.token;
}

/**
 * Permanently deletes the signed-in customer account via the `delete-account` edge function.
 */
export async function deleteMyAccount() {
  const { data, error } = await supabase.functions.invoke('delete-account');
  if (error) throw error;
  if (data?.error) throw new Error(data.error);
  await supabase.auth.signOut();
}
