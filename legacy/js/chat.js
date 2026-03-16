/* js/chat.js - Luxe Concierge v2 */

const SESSION_KEY = 'hairlove_chat_history';
const MAX_SESSION_MSGS = 20;

// Contextual Chips
const CONTEXTUAL_CHIPS = {
    default: ['Orari apertura', 'Dove siete?', 'Prezzi', 'Prenota ora'],
    after_servizi: ['Quanto dura?', 'Posso prenotare?', 'Altri servizi'],
    after_booking: ['Posso cancellare?', 'Devo pagare subito?', 'Avete un numero?'],
    after_orari: ['Prenota appuntamento', 'Avete posto oggi?', 'Numero di telefono'],
};

document.addEventListener('DOMContentLoaded', () => {
    initChatWidget();
});

function initChatWidget() {
    // 1. Inject HTML Structure
    const chatHTML = `
        <div id="chat-widget-launcher" title="Chiedi al nostro Assistente AI">
            <span class="material-symbols-outlined">smart_toy</span>
        </div>
        <div id="chat-widget-window">
            <div class="chat-header">
                <div class="chat-header-info">
                    <div class="chat-bot-avatar">
                        <span style="font-weight: 800; font-size: 1.1rem;">LC</span>
                    </div>
                    <div class="chat-header-text">
                        <h3>Luxe Concierge <span class="ai-badge">AI</span></h3>
                        <p><span class="status-dot"></span> Risponde subito</p>
                    </div>
                </div>
                <button class="chat-close-btn" id="chat-close">
                    <span class="material-symbols-outlined">close</span>
                </button>
            </div>
            <div id="chat-messages">
                <div class="message bot">
                    Benvenuto in <strong>Hair Love Parrucchieri</strong>. Sono il Luxe Concierge, il tuo assistente virtuale. Come posso aiutarti oggi a esaltare la tua bellezza?
                </div>
            </div>
            <div class="chat-suggestions" id="chat-suggestions">
                <!-- Injected dynamically -->
            </div>
            <div class="chat-input-area">
                <form id="chat-form">
                    <div class="chat-input-wrapper">
                        <input type="text" id="chat-input" placeholder="Scrivi un messaggio..." autocomplete="off">
                        <button type="submit" id="chat-send-btn">
                            <span class="material-symbols-outlined">send</span>
                        </button>
                    </div>
                </form>
            </div>
            <a href="https://wa.me/393932442655" target="_blank" class="chat-wa-footer">
                <span class="material-symbols-outlined" style="font-size: 1rem;">chat</span> Parla con noi su WhatsApp
            </a>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', chatHTML);

    // 2. Element References
    const launcher = document.getElementById('chat-widget-launcher');
    const chatWindow = document.getElementById('chat-widget-window');
    const closeBtn = document.getElementById('chat-close');
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const messagesContainer = document.getElementById('chat-messages');

    let chatHistory = [];
    let sessionMsgCount = 0;

    // Load from session
    function loadFromSession() {
        try {
            const saved = sessionStorage.getItem(SESSION_KEY);
            return saved ? JSON.parse(saved) : [];
        } catch (e) { return []; }
    }

    function saveToSession(history) {
        try {
            sessionStorage.setItem(SESSION_KEY, JSON.stringify(history.slice(-MAX_SESSION_MSGS)));
        } catch (e) { }
    }

    const savedHistory = loadFromSession();
    if (savedHistory.length > 0) {
        // Clear default msg
        messagesContainer.innerHTML = '';
        savedHistory.forEach(msg => {
            renderMessageBubble(msg.role, msg.content, false);
            sessionMsgCount += (msg.role === 'user' ? 1 : 0);
        });
        chatHistory = savedHistory;
        updateChips('none');
    } else {
        updateChips('default');
    }

    // Proactive Trigger
    if (!sessionStorage.getItem('chat_proactive_shown') && savedHistory.length === 0) {
        setTimeout(() => {
            if (!chatWindow.classList.contains('active')) {
                launcher.insertAdjacentHTML('afterbegin', '<span class="chat-notif-dot" id="chat-dot"></span>');
                setTimeout(() => {
                    if (!chatWindow.classList.contains('active')) {
                        chatWindow.classList.add('active');
                        launcher.style.display = 'none';
                        renderMessageBubble('bot', 'Ciao! 👋 Posso aiutarti a trovare il servizio giusto o prenotare un appuntamento. Basta chiedere!');
                        sessionStorage.setItem('chat_proactive_shown', '1');
                        const dot = document.getElementById('chat-dot');
                        if (dot) dot.remove();
                    }
                }, 2000);
            }
        }, 15000);
    }

    // 3. Toggle Logic
    launcher.addEventListener('click', () => {
        chatWindow.classList.add('active');
        launcher.style.display = 'none';
        chatInput.focus();
        const dot = document.getElementById('chat-dot');
        if (dot) dot.remove();
        sessionStorage.setItem('chat_proactive_shown', '1');
    });

    closeBtn.addEventListener('click', () => {
        chatWindow.classList.remove('active');
        launcher.style.display = 'flex';
    });

    // 4. Message Rendering
    function renderMessageBubble(role, content, animate = true, delayMs = 0) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${role}`;

        let finalHtml = content;

        // Add timestamp
        const time = new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
        finalHtml += `<div class="msg-time">${time}</div>`;

        // Add feedback thumbs for bot messages (only if new)
        if (role === 'bot' && animate) {
            finalHtml += `
                <div class="msg-feedback">
                    <button class="thumb-btn up" title="Risposta utile"><span class="material-symbols-outlined">thumb_up</span></button>
                    <button class="thumb-btn down" title="Risposta non utile"><span class="material-symbols-outlined">thumb_down</span></button>
                </div>
            `;
        }

        msgDiv.innerHTML = finalHtml;

        if (!animate) {
            msgDiv.style.animation = 'none';
            msgDiv.style.opacity = '1';
            msgDiv.style.transform = 'translateY(0)';
        } else if (delayMs > 0) {
            msgDiv.style.animationDelay = `${delayMs}ms`;
        }

        messagesContainer.appendChild(msgDiv);
        setTimeout(() => {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }, delayMs + 10);

        // Attach feedback events
        if (role === 'bot' && animate) {
            const btnUp = msgDiv.querySelector('.thumb-btn.up');
            const btnDown = msgDiv.querySelector('.thumb-btn.down');

            const handleFeedback = async (rating, btn) => {
                btnUp.classList.remove('active');
                btnDown.classList.remove('active');
                btn.classList.add('active');

                if (typeof supabaseClient !== 'undefined') {
                    const sessionId = sessionStorage.getItem('hairlove_session_id') || Math.random().toString(36).substring(7);
                    sessionStorage.setItem('hairlove_session_id', sessionId);

                    try {
                        await supabaseClient.from('chat_feedback').insert({
                            session_id: sessionId,
                            message_content: content.replace(/<[^>]*>/g, '').substring(0, 200),
                            rating: rating
                        });
                    } catch (e) { console.error('Feedback error'); }
                }
            };
            btnUp.addEventListener('click', () => handleFeedback(1, btnUp));
            btnDown.addEventListener('click', () => handleFeedback(-1, btnDown));
        }
    }

    function showTyping() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'typing';
        typingDiv.id = 'typing-indicator';
        typingDiv.innerHTML = '<span></span><span></span><span></span>';
        messagesContainer.appendChild(typingDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    function hideTyping() {
        const indicator = document.getElementById('typing-indicator');
        if (indicator) indicator.remove();
    }

    function updateChips(contextKey) {
        const chipsContainer = document.getElementById('chat-suggestions');
        if (contextKey === 'none') {
            chipsContainer.style.display = 'none';
            return;
        }

        const chips = CONTEXTUAL_CHIPS[contextKey] || CONTEXTUAL_CHIPS['default'];
        chipsContainer.innerHTML = '';
        chips.forEach(label => {
            const chip = document.createElement('button');
            chip.className = 'suggestion-chip';
            chip.textContent = label;
            chip.type = 'button';
            chip.addEventListener('click', () => { handleUserMessage(label); });
            chipsContainer.appendChild(chip);
        });
        chipsContainer.style.display = 'flex';
    }

    // HTML Sanitizer per storia
    function stripHtml(text) {
        return text.replace(/<[^>]*>/g, '').trim();
    }

    // Markdown Parser
    function parseMarkdown(text) {
        return text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/\n\n/g, '</p><p>')
            .replace(/\n/g, '<br>');
    }

    // 5. Message Processing
    async function handleUserMessage(text) {
        if (!text.trim()) return;

        // Client-side rate limiting
        if (sessionMsgCount >= 15) {
            renderMessageBubble('user', text);
            renderMessageBubble('bot', "Hai raggiunto il limite di messaggi per questa sessione. Ti preghiamo di contattarci su WhatsApp al +39 393 244 2655 per ulteriore assistenza.");
            chatInput.value = '';
            return;
        }

        renderMessageBubble('user', text);
        chatInput.value = '';
        sessionMsgCount++;

        chatHistory.push({ role: 'user', content: stripHtml(text) });
        saveToSession(chatHistory);
        updateChips('none');
        showTyping();

        // Layer 1: FAQ locale
        if (typeof findFAQ === 'function') {
            const faqMatch = findFAQ(text);
            if (faqMatch) {
                setTimeout(() => {
                    hideTyping();
                    renderMessageBubble('bot', parseMarkdown(faqMatch.response));
                    chatHistory.push({ role: 'assistant', content: stripHtml(faqMatch.response) });
                    saveToSession(chatHistory);

                    if (faqMatch.category === 'booking') updateChips('after_booking');
                    else if (faqMatch.category === 'servizi') updateChips('after_servizi');
                    else if (faqMatch.category === 'info') updateChips('after_orari');

                }, 400); // Finta latenza per naturalezza
                return;
            }
        }

        // Layer 2: Booking Intent
        if (typeof detectBookingIntent === 'function' && typeof renderBookingCard === 'function') {
            const intent = detectBookingIntent(text);
            if (intent) {
                setTimeout(() => {
                    hideTyping();
                    let msg = "Certamente! Puoi prenotare direttamente qui:";
                    if (intent.service) msg = `Ottima scelta il ${intent.service}. Puoi prenotare i prossimi slot disponibili qui:`;

                    renderMessageBubble('bot', msg);
                    chatHistory.push({ role: 'assistant', content: msg });

                    const cardHtml = renderBookingCard(intent.service);
                    renderMessageBubble('bot', cardHtml, true, 250);

                    saveToSession(chatHistory);
                    updateChips('after_booking');
                }, 400);
                return;
            }
        }

        // Layer 3: Supabase Edge Function (Gemini)
        try {
            if (typeof supabaseClient === 'undefined') {
                throw new Error("Supabase client not loaded");
            }

            const { data, error } = await supabaseClient.functions.invoke('gemini-chat', {
                body: { messages: chatHistory }
            });

            hideTyping();

            if (error) {
                // Rate limit (429) è gestito dalla edge function e restituito tipicamente tramite payload o error code
                console.error("Supabase edge function error:", error);
                throw error;
            }

            if (data && data.content) {
                const outHtml = parseMarkdown(data.content);
                renderMessageBubble('bot', outHtml);
                chatHistory.push({ role: 'assistant', content: data.content }); // data.content from server is already stripped
                saveToSession(chatHistory);
                updateChips('default');
            } else {
                renderMessageBubble('bot', "Mi dispiace, non sono riuscito a elaborare la richiesta. Per info urgenti scrivici su WhatsApp.");
            }
        } catch (err) {
            console.error('Chat AI Error:', err);
            hideTyping();

            // Layer 4: Fallback
            let fallBackMsg = "Spiacente, si è verificato un errore di connessione. Puoi contattarci direttamente su WhatsApp.";
            if (err.message && err.message.includes('troppi messaggi') || err.status === 429) {
                fallBackMsg = "Hai inviato troppi messaggi. Riprova tra un'ora o contattaci direttamente al +39 393 244 2655.";
            }

            renderMessageBubble('bot', fallBackMsg);
            chatHistory.push({ role: 'assistant', content: stripHtml(fallBackMsg) });
            saveToSession(chatHistory);
        }
    }

    // 5. Event Listeners
    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        handleUserMessage(chatInput.value);
    });

    // Magnetic Hover on Send Button
    const sendBtn = document.getElementById('chat-send-btn');
    if (sendBtn) {
        sendBtn.addEventListener('mousemove', (e) => {
            const rect = sendBtn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            sendBtn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px) scale(1.05)`;
        });
        sendBtn.addEventListener('mouseleave', () => {
            sendBtn.style.transform = '';
        });
    }
}
