import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!  // service role per bypassare RLS
);

const MAX_REQUESTS = 20;  // per finestra
const WINDOW_MS = 3600 * 1000;  // 1 ora

export async function checkRateLimit(ip: string): Promise<boolean> {
    const windowStart = new Date(Date.now() - WINDOW_MS).toISOString();

    const { data } = await supabase
        .from('chat_rate_limits')
        .select('id, count')
        .eq('ip', ip)
        .gte('window_start', windowStart)
        .maybeSingle();

    if (!data) {
        // Primo messaggio in questa finestra
        await supabase.from('chat_rate_limits').insert({ ip, count: 1, window_start: new Date().toISOString() });
        return true;
    }

    if (data.count >= MAX_REQUESTS) return false;  // rate limit raggiunto

    await supabase.from('chat_rate_limits').update({ count: data.count + 1 }).eq('id', data.id);
    return true;
}
