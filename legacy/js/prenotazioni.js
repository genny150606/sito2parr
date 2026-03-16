/**
 * Hair Love Parrucchieri — Booking Wizard v2
 * 3-step wizard: Service → Stylist/Date/Time → Personal Details & Confirm
 */
document.addEventListener('DOMContentLoaded', async () => {
    // ═══ STATE ═══
    let currentStep = 1;
    const bookingData = {
        serviceId: null,
        serviceName: '',
        servicePrice: 0,
        serviceDuration: 0,
        staffId: null,
        staffName: '',
        date: '',
        dateFormatted: '',
        time: '',
        customerName: '',
        customerPhone: '',
        customerEmail: '',
        notes: ''
    };

    let allServices = [];
    let allStaff = [];
    let flatpickrInstance = null;

    // ═══ DOM REFS ═══
    const serviceGrid = document.getElementById('serviceSelectGrid');
    const staffGrid = document.getElementById('staffSelectGrid');
    const timeSlotsGrid = document.getElementById('timeSlotsGrid');
    const wizardDate = document.getElementById('wizardDate');
    const sidebarSummaryBody = document.getElementById('sidebarSummaryBody');
    const finalSummaryBody = document.getElementById('finalSummaryBody');
    const bookingForm = document.getElementById('bookingForm');
    const manageBookingLink = document.getElementById('manageBookingLink');
    const successMessage = document.getElementById('successMessage');

    // Buttons
    const btnStep1Next = document.getElementById('btnStep1Next');
    const btnStep2Back = document.getElementById('btnStep2Back');
    const btnStep2Next = document.getElementById('btnStep2Next');
    const btnStep3Back = document.getElementById('btnStep3Back');
    const btnConfirm = document.getElementById('btnConfirm');

    // Progress indicators
    const stepIndicators = document.querySelectorAll('.wizard-step-indicator');
    const connector12 = document.getElementById('connector-1-2');
    const connector23 = document.getElementById('connector-2-3');

    // ═══ ALL TIME SLOTS ═══
    const ALL_TIME_SLOTS = [
        '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00',
        '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00',
        '17:30', '18:00', '18:30', '19:00'
    ];

    // ═══ FETCH DATA ═══
    try {
        const [servicesRes, staffRes] = await Promise.all([
            supabaseClient.from('products_services').select('*').order('name'),
            supabaseClient.from('staff').select('*').eq('is_active', true).order('name')
        ]);

        if (servicesRes.data) allServices = servicesRes.data;
        if (staffRes.data) allStaff = staffRes.data;
    } catch (err) {
        console.error('Error fetching data:', err);
    }

    // Fallback services
    if (allServices.length === 0) {
        allServices = [
            { id: 'fallback-1', name: 'Taglio Couture', price: 65, duration_minutes: 60, category: 'Taglio', description: 'Taglio personalizzato e styling professionale.' },
            { id: 'fallback-2', name: 'Balayage Signature', price: 120, duration_minutes: 120, category: 'Colore', description: 'Schiariture naturali e luminose.' },
            { id: 'fallback-3', name: 'Keratina Lux', price: 180, duration_minutes: 120, category: 'Trattamento', description: 'Lisciatura alla cheratina per capelli setosi.' },
            { id: 'fallback-4', name: 'Styling Eventi', price: 150, duration_minutes: 90, category: 'Styling', description: 'Acconciatura perfetta per ogni evento speciale.' },
            { id: 'fallback-5', name: 'Colore Organico', price: 90, duration_minutes: 90, category: 'Colore', description: 'Colorazione naturale e rispettosa dei capelli.' },
            { id: 'fallback-6', name: 'Spa Capillare', price: 95, duration_minutes: 60, category: 'Trattamento', description: 'Trattamento rigenerante per cute e capelli.' }
        ];
    }

    // Fallback staff
    if (allStaff.length === 0) {
        allStaff = [
            { id: 'fallback-s1', name: 'Raffaele', role: 'Master Stylist' },
            { id: 'fallback-s2', name: 'Genny', role: 'Colorista' },
            { id: 'fallback-s3', name: 'Sara', role: 'Stylist' }
        ];
    }

    // ═══ RENDER SERVICES (Step 1) ═══
    function renderServices() {
        serviceGrid.innerHTML = '';
        allServices.forEach(service => {
            const card = document.createElement('div');
            card.className = 'service-select-card';
            card.dataset.serviceId = service.id;
            card.innerHTML = `
                <div class="ssc-name">${service.name}</div>
                <span class="ssc-category">${service.category || 'Servizio'}</span>
                <div class="ssc-desc">${service.description || 'Trattamento esclusivo per la cura e la bellezza dei tuoi capelli.'}</div>
                <div class="ssc-meta">
                    <span class="ssc-price">€${service.price}</span>
                    <span class="ssc-duration">
                        <span class="material-symbols-outlined" style="font-size:1rem">schedule</span>
                        ${service.duration_minutes} min
                    </span>
                </div>
            `;
            card.addEventListener('click', () => selectService(service, card));
            serviceGrid.appendChild(card);
        });
    }

    function selectService(service, card) {
        document.querySelectorAll('.service-select-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        bookingData.serviceId = service.id;
        bookingData.serviceName = service.name;
        bookingData.servicePrice = service.price;
        bookingData.serviceDuration = service.duration_minutes;
        btnStep1Next.disabled = false;
        updateSidebar();
    }

    // ═══ RENDER STAFF (Step 2) ═══
    function renderStaff() {
        staffGrid.innerHTML = '';
        allStaff.forEach(member => {
            const card = document.createElement('div');
            card.className = 'staff-select-card';
            card.dataset.staffId = member.id;
            card.innerHTML = `
                <div class="staff-name">${member.name}</div>
                <div class="staff-role">${member.role}</div>
            `;
            card.addEventListener('click', () => selectStaff(member, card));
            staffGrid.appendChild(card);
        });
    }

    function selectStaff(member, card) {
        document.querySelectorAll('.staff-select-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        bookingData.staffId = member.id;
        bookingData.staffName = member.name;
        updateAvailability();
        updateSidebar();
        checkStep2Complete();
    }

    // ═══ FLATPICKR (Step 2) ═══
    function initFlatpickr() {
        if (flatpickrInstance) return;
        flatpickrInstance = flatpickr(wizardDate, {
            locale: 'it',
            dateFormat: 'Y-m-d',
            altInput: true,
            altFormat: 'j F Y',
            minDate: 'today',
            animate: true,
            disableMobile: 'true',
            disable: [
                function (date) {
                    return (date.getDay() === 0); // Disable Sunday
                }
            ],
            onChange: function (selectedDates, dateStr) {
                bookingData.date = dateStr;
                bookingData.dateFormatted = flatpickrInstance.formatDate(selectedDates[0], 'j F Y');
                bookingData.time = ''; // reset time on date change
                document.querySelectorAll('.time-pill').forEach(p => p.classList.remove('selected'));
                updateAvailability();
                updateSidebar();
                checkStep2Complete();
            }
        });
    }

    // ═══ TIME SLOTS ═══
    async function updateAvailability() {
        if (!bookingData.staffId || !bookingData.date) {
            timeSlotsGrid.innerHTML = '<p style="color: var(--color-text-muted); grid-column: 1 / -1; text-align: center; font-size: 0.9rem;">Seleziona stilista e data per vedere gli orari disponibili</p>';
            return;
        }

        let bookedTimes = [];
        try {
            const { data: bookings, error } = await supabaseClient
                .rpc('get_booked_times', {
                    p_date: bookingData.date,
                    p_staff_id: bookingData.staffId
                });
            if (!error && bookings) {
                bookedTimes = bookings.map(b => b.booked_time);
            }
        } catch (err) {
            console.error('Error fetching availability:', err);
        }

        renderTimeSlots(bookedTimes);
    }

    function renderTimeSlots(bookedTimes = []) {
        timeSlotsGrid.innerHTML = '';

        // Determine available slots based on day
        const selectedDate = new Date(bookingData.date);
        const dayOfWeek = selectedDate.getDay(); // 0=Sun, 6=Sat
        let slots = [...ALL_TIME_SLOTS];

        // Saturday: close at 19:00 (no 19:00 slot)
        if (dayOfWeek === 6) {
            slots = slots.filter(s => s < '19:00');
        }
        // Monday: start at 09:00 (already in list)
        // Tue-Fri: start at 08:30
        if (dayOfWeek >= 2 && dayOfWeek <= 5) {
            slots = ['08:30', ...slots];
        }

        slots.forEach(time => {
            const pill = document.createElement('div');
            pill.className = 'time-pill';
            pill.textContent = time;

            // Normalize time comparison (bookedTimes may have :00 suffix)
            const isBooked = bookedTimes.some(bt => {
                const normalized = bt.substring(0, 5);
                return normalized === time;
            });

            if (isBooked) {
                pill.classList.add('booked');
            } else {
                pill.addEventListener('click', () => selectTime(time, pill));
            }

            // Restore selection
            if (time === bookingData.time) {
                pill.classList.add('selected');
            }

            timeSlotsGrid.appendChild(pill);
        });
    }

    function selectTime(time, pill) {
        document.querySelectorAll('.time-pill').forEach(p => p.classList.remove('selected'));
        pill.classList.add('selected');
        bookingData.time = time;
        updateSidebar();
        checkStep2Complete();
    }

    function checkStep2Complete() {
        const complete = bookingData.staffId && bookingData.date && bookingData.time;
        btnStep2Next.disabled = !complete;
    }

    // ═══ SIDEBAR & SUMMARY ═══
    function updateSidebar() {
        let html = '';
        if (bookingData.serviceName) {
            html += `<div class="summary-row"><span class="label">Servizio</span><span class="value">${bookingData.serviceName}</span></div>`;
        }
        if (bookingData.staffName) {
            html += `<div class="summary-row"><span class="label">Stilista</span><span class="value">${bookingData.staffName}</span></div>`;
        }
        if (bookingData.dateFormatted) {
            html += `<div class="summary-row"><span class="label">Data</span><span class="value">${bookingData.dateFormatted}</span></div>`;
        }
        if (bookingData.time) {
            html += `<div class="summary-row"><span class="label">Ora</span><span class="value">${bookingData.time}</span></div>`;
        }
        if (bookingData.servicePrice) {
            html += `<div class="summary-row total"><span class="label">Totale</span><span class="value">€${bookingData.servicePrice}</span></div>`;
        }

        if (html) {
            sidebarSummaryBody.innerHTML = html;
        } else {
            sidebarSummaryBody.innerHTML = '<p style="color: var(--color-text-muted); font-size: 0.9rem;">Seleziona un servizio per iniziare</p>';
        }
    }

    function updateFinalSummary() {
        finalSummaryBody.innerHTML = `
            <div class="summary-row"><span class="label">Servizio</span><span class="value">${bookingData.serviceName}</span></div>
            <div class="summary-row"><span class="label">Stilista</span><span class="value">${bookingData.staffName}</span></div>
            <div class="summary-row"><span class="label">Data</span><span class="value">${bookingData.dateFormatted}</span></div>
            <div class="summary-row"><span class="label">Ora</span><span class="value">${bookingData.time}</span></div>
            <div class="summary-row"><span class="label">Durata</span><span class="value">${bookingData.serviceDuration} min</span></div>
            <div class="summary-row total"><span class="label">Totale</span><span class="value">€${bookingData.servicePrice}</span></div>
        `;
    }

    // ═══ STEP NAVIGATION ═══
    function goToStep(step, direction = 'forward') {
        const prevStep = currentStep;
        currentStep = step;

        // Hide all steps
        document.querySelectorAll('.wizard-step').forEach(s => {
            s.classList.remove('active', 'reverse');
        });

        // Show target step
        const targetStep = document.getElementById(`wizard-step-${step}`);
        if (targetStep) {
            targetStep.classList.add('active');
            if (direction === 'back') {
                targetStep.classList.add('reverse');
            }
        }

        // Update progress indicators
        updateProgressBar(step);

        // Scroll to top of wizard
        document.querySelector('.wizard-progress').scrollIntoView({ behavior: 'smooth', block: 'start' });

        // Step-specific init
        if (step === 2) {
            renderStaff();
            initFlatpickr();
            // Restore selections
            if (bookingData.staffId) {
                const staffCard = staffGrid.querySelector(`[data-staff-id="${bookingData.staffId}"]`);
                if (staffCard) staffCard.classList.add('selected');
            }
        }
        if (step === 3) {
            updateFinalSummary();
        }
    }

    function showSuccess(token) {
        currentStep = 'success';
        document.querySelectorAll('.wizard-step').forEach(s => s.classList.remove('active', 'reverse'));
        document.getElementById('wizard-step-success').classList.add('active');
        document.querySelector('.wizard-progress').style.display = 'none';
        document.querySelector('.wizard-sidebar').style.display = 'none';
        document.querySelector('.wizard-layout').style.gridTemplateColumns = '1fr';

        if (token) {
            manageBookingLink.href = `gestisci-prenotazione.html?token=${token}`;
        }
    }

    function updateProgressBar(step) {
        stepIndicators.forEach(ind => {
            const s = parseInt(ind.dataset.step);
            ind.classList.remove('active', 'completed', 'disabled');
            if (s < step) {
                ind.classList.add('completed');
            } else if (s === step) {
                ind.classList.add('active');
            } else {
                ind.classList.add('disabled');
            }
        });

        connector12.classList.toggle('active', step >= 2);
        connector23.classList.toggle('active', step >= 3);
    }

    // ═══ BUTTON HANDLERS ═══
    btnStep1Next.addEventListener('click', () => goToStep(2, 'forward'));
    btnStep2Back.addEventListener('click', () => goToStep(1, 'back'));
    btnStep2Next.addEventListener('click', () => goToStep(3, 'forward'));
    btnStep3Back.addEventListener('click', () => goToStep(2, 'back'));

    // Progress bar click navigation (only to completed steps)
    stepIndicators.forEach(ind => {
        ind.addEventListener('click', () => {
            const targetStep = parseInt(ind.dataset.step);
            if (ind.classList.contains('completed') || ind.classList.contains('active')) {
                goToStep(targetStep, targetStep < currentStep ? 'back' : 'forward');
            }
        });
    });

    // ═══ FORM SUBMIT ═══
    bookingForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        bookingData.customerName = document.getElementById('bookingName').value;
        bookingData.customerPhone = document.getElementById('bookingPhone').value;
        bookingData.customerEmail = document.getElementById('bookingEmail').value;
        bookingData.notes = document.getElementById('bookingNotes').value;

        btnConfirm.disabled = true;
        btnConfirm.innerHTML = '<span class="material-symbols-outlined" style="font-size:1.1rem; animation: spin 1s linear infinite">progress_activity</span> Invio in corso...';

        try {
            const timeWithSeconds = bookingData.time.length === 5 ? `${bookingData.time}:00` : bookingData.time;

            const { data: insertData, error: insertError } = await supabaseClient
                .from('bookings')
                .insert([{
                    customer_name: bookingData.customerName,
                    customer_phone: bookingData.customerPhone,
                    customer_email: bookingData.customerEmail,
                    service_id: bookingData.serviceId,
                    staff_id: bookingData.staffId,
                    booking_date: bookingData.date,
                    booking_time: timeWithSeconds,
                    notes: bookingData.notes,
                    status: 'pending'
                }])
                .select('confirmation_token')
                .single();

            if (insertError) {
                if (insertError.code === '23505' || (insertError.message && insertError.message.includes('unique'))) {
                    if (typeof window.showToast === 'function') {
                        window.showToast("L'orario selezionato non è più disponibile. Scegli un altro orario.", 'error');
                    } else {
                        alert("L'orario selezionato non è più disponibile. Scegli un altro orario.");
                    }
                    goToStep(2, 'back');
                    btnConfirm.disabled = false;
                    btnConfirm.innerHTML = '<span class="material-symbols-outlined" style="font-size:1.1rem">check_circle</span> Conferma Prenotazione';
                    updateAvailability();
                    return;
                }
                throw insertError;
            }

            const token = insertData?.confirmation_token || null;

            // Try to send confirmation email (best effort)
            try {
                await supabaseClient.functions.invoke('send-confirmation', {
                    body: {
                        record: {
                            id: insertData?.id,
                            customer_name: bookingData.customerName,
                            customer_email: bookingData.customerEmail,
                            booking_date: bookingData.dateFormatted,
                            booking_time: bookingData.time,
                            service_name: bookingData.serviceName,
                            staff_name: bookingData.staffName,
                            confirmation_token: token
                        }
                    }
                });
            } catch (emailErr) {
                console.warn('Email send failed (non-critical):', emailErr);
            }

            showSuccess(token);

        } catch (err) {
            console.error('Error saving booking:', err);
            if (typeof window.showToast === 'function') {
                window.showToast('Si è verificato un errore. Riprova.', 'error');
            } else {
                alert('Si è verificato un errore. Riprova.');
            }
            btnConfirm.disabled = false;
            btnConfirm.innerHTML = '<span class="material-symbols-outlined" style="font-size:1.1rem">check_circle</span> Conferma Prenotazione';
        }
    });

    // ═══ INIT ═══
    renderServices();
    updateSidebar();
});
