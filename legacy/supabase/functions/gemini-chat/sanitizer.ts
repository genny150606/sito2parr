export function sanitizeMessages(messages: Array<{ role: string, content: string }>) {
    return messages
        .filter(m => m.role === 'user' || m.role === 'assistant')
        .map(m => ({
            role: m.role,
            // Strippare tag HTML dal testo per non inviare HTML a Gemini
            content: m.content.replace(/<[^>]*>/g, '').trim().slice(0, 500) // max 500 char/msg
        }));
}

export function sanitizeOutput(text: string): string {
    return text
        // Markdown → HTML sicuro
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        // Rimuovere eventuali triple backtick (code blocks non desiderati)
        .replace(/```[\s\S]*?```/g, '')
        // Convertire newline in <br>
        .replace(/\n\n/g, '</p><p>')
        .replace(/\n/g, '<br>')
        // Sanificare eventuali tag HTML non desiderati nell'output AI
        .replace(/<(?!strong|em|br|p|a)[^>]*>/gi, '')
        .trim();
}
