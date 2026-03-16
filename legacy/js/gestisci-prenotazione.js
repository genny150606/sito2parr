/**
 * Hair Love Parrucchieri — Booking Management
 * Allows customers to view and cancel bookings via secure token
 */
document.addEventListener('DOMContentLoaded', async () => {
    const loadingEl = document.getElementById('manageLoading');
    const notFoundEl = document.getElementById('manageNotFound');
    const detailsEl = document.getElementById('manageDetails');
    const cancelledEl = document.getElementById('manageCancelled');
    const statusBadge = document.getElementById('statusBadge');
    const detailsList = document.getElementById('bookingDetailsList');
    const actionsEl = document.getElementById('manageActions');
    const btnCancel = document.getElementById('btnCancelBooking');

    // Extract token from URL
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');

    if (!token) {
        loadingEl.style.display = 'none';
        notFoundEl.style.display = 'block';
        return;
    }

    // Fetch booking by token
    try {
        const { data: booking, error } = await supabaseClient
            .from('bookings')
            .select(`
                *,
                products_services ( name, price, duration_minutes ),
                staff ( name, role )
            `)
            .eq('confirmation_token', token)
            .single();

        if (error || !booking) {
            loadingEl.style.display = 'none';
            notFoundEl.style.display = 'block';
            return;
        }

        // Show booking details
        loadingEl.style.display = 'none';
        detailsEl.style.display = 'block';

        // Status badge
        const statusMap = {
            'pending': { text: 'In Attesa', class: 'pending' },
            'confirmed': { text: 'Confermata', class: 'confirmed' },
            'cancelled': { text: 'Annullata', class: 'cancelled' }
        };
        const statusInfo = statusMap[booking.status] || statusMap.pending;
        statusBadge.textContent = statusInfo.text;
        statusBadge.className = `status-badge ${statusInfo.class}`;

        // Format date
        const dateObj = new Date(booking.booking_date + 'T00:00:00');
        const formattedDate = dateObj.toLocaleDateString('it-IT', {
            weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
        });

        // Format time (remove seconds)
        const formattedTime = booking.booking_time.substring(0, 5);

        // Service and staff names
        const serviceName = booking.products_services?.name || 'Servizio';
        const servicePrice = booking.products_services?.price || '-';
        const serviceDuration = booking.products_services?.duration_minutes || '-';
        const staffName = booking.staff?.name || 'Stilista';

        detailsList.innerHTML = `
            <div class="manage-detail">
                <span class="md-label">Nome</span>
                <span class="md-value">${booking.customer_name}</span>
            </div>
            <div class="manage-detail">
                <span class="md-label">Servizio</span>
                <span class="md-value">${serviceName}</span>
            </div>
            <div class="manage-detail">
                <span class="md-label">Stilista</span>
                <span class="md-value">${staffName}</span>
            </div>
            <div class="manage-detail">
                <span class="md-label">Data</span>
                <span class="md-value">${formattedDate}</span>
            </div>
            <div class="manage-detail">
                <span class="md-label">Orario</span>
                <span class="md-value">${formattedTime}</span>
            </div>
            <div class="manage-detail">
                <span class="md-label">Durata</span>
                <span class="md-value">${serviceDuration} min</span>
            </div>
            <div class="manage-detail">
                <span class="md-label">Prezzo</span>
                <span class="md-value" style="color: var(--color-accent); font-weight: 800;">€${servicePrice}</span>
            </div>
            ${booking.notes ? `<div class="manage-detail"><span class="md-label">Note</span><span class="md-value">${booking.notes}</span></div>` : ''}
        `;

        // Hide cancel button if already cancelled
        if (booking.status === 'cancelled') {
            actionsEl.style.display = 'none';
        }

        // Cancel handler
        btnCancel.addEventListener('click', async () => {
            if (!confirm('Sei sicuro di voler annullare la prenotazione?')) return;

            btnCancel.disabled = true;
            btnCancel.innerHTML = '<span class="material-symbols-outlined" style="font-size:1rem; animation: spin 1s linear infinite">progress_activity</span> Annullamento...';

            try {
                const { error: updateError } = await supabaseClient
                    .from('bookings')
                    .update({ status: 'cancelled' })
                    .eq('confirmation_token', token);

                if (updateError) throw updateError;

                detailsEl.style.display = 'none';
                cancelledEl.style.display = 'block';
            } catch (err) {
                console.error('Error cancelling booking:', err);
                alert('Si è verificato un errore. Riprova o contattaci telefonicamente.');
                btnCancel.disabled = false;
                btnCancel.innerHTML = '<span class="material-symbols-outlined" style="font-size:1rem">cancel</span> Annulla Prenotazione';
            }
        });

    } catch (err) {
        console.error('Error:', err);
        loadingEl.style.display = 'none';
        notFoundEl.style.display = 'block';
    }
});
