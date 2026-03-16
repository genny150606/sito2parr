import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { SYSTEM_PROMPT_BASE, buildSystemPrompt } from './system-prompt.ts'
import { checkRateLimit } from './rate-limiter.ts'
import { sanitizeMessages, sanitizeOutput } from './sanitizer.ts'

const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY')!;
const GEMINI_MODEL = 'gemini-2.5-flash';
const MAX_HISTORY = 10; // massimo 10 turni di storia inviati
const MAX_TOKENS_OUT = 400; // risposta breve — salone, non chatGPT

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
    if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

    try {
        // 1. Estrarre IP per rate limiting
        const ip = req.headers.get('x-forwarded-for') ?? 'unknown';

        // 2. Rate limit: max 20 messaggi / ora / IP
        const rateLimitOk = await checkRateLimit(ip);
        if (!rateLimitOk) {
            return new Response(JSON.stringify({ content: 'Hai inviato troppi messaggi. Riprova tra un\'ora o contattaci direttamente al +39 393 244 2655.' }),
                { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }

        // 3. Parse e validazione body
        const body = await req.json();
        if (!body.messages || !Array.isArray(body.messages)) {
            return new Response(JSON.stringify({ error: 'Invalid payload' }), { status: 400, headers: corsHeaders });
        }

        // 4. Sanificare i messaggi (rimuovere HTML, troncate a MAX_HISTORY)
        const cleanMessages = sanitizeMessages(body.messages).slice(-MAX_HISTORY);

        // 5. Costruire system prompt con contesto dinamico (data/ora/apertura)
        const systemPrompt = buildSystemPrompt();

        // 6. Costruire payload per Gemini API
        const geminiPayload = {
            system_instruction: { parts: [{ text: systemPrompt }] },
            contents: cleanMessages.map(m => ({
                role: m.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: m.content }]
            })),
            generationConfig: {
                maxOutputTokens: MAX_TOKENS_OUT,
                temperature: 0.7,
                topP: 0.9,
            },
            safetySettings: [
                { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
                { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
            ]
        };

        // 7. Chiamata Gemini API con retry automatico
        let geminiResponse = null;
        let lastErrorText = '';
        for (let attempt = 0; attempt < 2; attempt++) {
            const res = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
                { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(geminiPayload) }
            );
            if (res.ok) {
                geminiResponse = await res.json();
                break;
            } else {
                lastErrorText = await res.text();
            }
            if (attempt === 0) await new Promise(r => setTimeout(r, 1000)); // wait 1s before retry
        }

        if (!geminiResponse) throw new Error(`Gemini status failed: ${lastErrorText}`);

        // 8. Estrarre e sanificare la risposta
        const rawText = geminiResponse.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
        const cleanText = sanitizeOutput(rawText);

        return new Response(JSON.stringify({ content: cleanText }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    } catch (err) {
        console.error('gemini-chat error:', err);
        return new Response(
            JSON.stringify({ content: 'Mi dispiace, si è verificato un errore tecnico. Puoi contattarci direttamente al +39 393 244 2655 o su WhatsApp.' }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }
});
