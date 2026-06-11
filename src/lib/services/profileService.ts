import { supabase } from '@/lib/supabase';

export interface Profile {
  id: string;
  full_name: string | null;
  username: string | null;
  email: string | null;
  phone: string | null;
  avatar_url: string | null;
  home_country: string | null;
  timezone: string | null;
  onboarded: boolean;
}

export const profileService = {
  async get(userId: string): Promise<Profile | null> {
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    if (error) return null;
    return data as Profile | null;
  },

  /** Ensure a profile row exists (covers email-confirmation & OAuth flows). */
  async ensure(userId: string, email?: string | null, fullName?: string | null): Promise<Profile | null> {
    const existing = await this.get(userId);
    if (existing) return existing;
    const { data } = await supabase
      .from('profiles')
      .upsert({ id: userId, email: email ?? null, full_name: fullName ?? null }, { onConflict: 'id' })
      .select('*')
      .maybeSingle();
    return data as Profile | null;
  },

  async complete(userId: string, fields: Partial<Profile>): Promise<Profile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .update({ ...fields, onboarded: true, updated_at: new Date().toISOString() })
      .eq('id', userId)
      .select('*')
      .maybeSingle();
    if (error) return null;
    return data as Profile | null;
  },
};
