const fs = require('fs');
eval(fs.readFileSync('js/chat-faq.js', 'utf8'));

console.log("FAQ Match per 'Orari apertura':", findFAQ('Orari apertura'));
console.log("FAQ Match per 'Voglio prenotare il balayage':", detectBookingIntent('Voglio prenotare il balayage'));
