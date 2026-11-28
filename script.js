// --- State Management (Data Structure) ---
let totalSlots = 12;
let parkingLots = Array.from({ length: totalSlots }, (_, i) => ({
    id: i + 1,
    occupied: false,
    vehicleNo: null,
    phone: null,
    membership: null,
    parkTime: null,
    expiryTime: null,
    notified: false
}));

let historyData = [];

// --- System Initialization ---
window.onload = () => {
    // Check local storage or start fresh
    renderGrid();
    setInterval(updateTimers, 1000); // Timer runs every second
};

// --- Authentication (Login Logic) ---
const VALID_ADMIN_ID = 'admin';
const VALID_ADMIN_PASS = 'admin@123';

function showLoginError(message) {
    const errorEl = document.getElementById('login-error');
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.remove('hidden');
    } else {
        alert(message);
    }
}

function clearLoginError() {
    const errorEl = document.getElementById('login-error');
    if (errorEl) {
        errorEl.textContent = '';
        errorEl.classList.add('hidden');
    }
}

function handleLogin(event) {
    if (event) event.preventDefault();

    const idInput = document.getElementById('admin-id');
    const passInput = document.getElementById('admin-pass');
    const id = idInput.value.trim();
    const pass = passInput.value;

    if (!id || !pass) {
        showLoginError("Please enter both Admin ID and Password.");
        return;
    }

    if (id === VALID_ADMIN_ID && pass === VALID_ADMIN_PASS) {
        clearLoginError();
        passInput.value = '';
        document.getElementById('login-screen').classList.remove('active');
        document.getElementById('login-screen').classList.add('hidden');

        document.getElementById('main-screen').classList.remove('hidden');
        document.getElementById('main-screen').classList.add('active');
    } else {
        showLoginError("Invalid Admin ID or Password.");
        passInput.value = '';
        passInput.focus();
    }
}

function logout() {
    document.getElementById('admin-id').value = '';
    document.getElementById('admin-pass').value = '';
    clearLoginError();

    document.getElementById('main-screen').classList.remove('active');
    document.getElementById('main-screen').classList.add('hidden');

    document.getElementById('login-screen').classList.remove('hidden');
    document.getElementById('login-screen').classList.add('active');
}

// --- Navigation Logic ---
function switchTab(tab) {
    document.getElementById('dashboard-tab').classList.add('hidden');
    document.getElementById('history-tab').classList.add('hidden');
    document.getElementById('tab-dashboard').classList.remove('active');
    document.getElementById('tab-history').classList.remove('active');

    if (tab === 'dashboard') {
        document.getElementById('dashboard-tab').classList.remove('hidden');
        document.getElementById('tab-dashboard').classList.add('active');
    } else {
        document.getElementById('history-tab').classList.remove('hidden');
        document.getElementById('tab-history').classList.add('active');
        renderHistory();
    }
}

// --- Parking Core Logic ---
function parkVehicle() {
    const vehicleNo = document.getElementById('vehicle-no').value;
    const phone = document.getElementById('owner-phone').value;
    const duration = parseInt(document.getElementById('duration').value);
    const membership = document.getElementById('membership').value;

    if (!vehicleNo || !phone) {
        alert("Please enter Vehicle Number and WhatsApp Phone Number.");
        return;
    }

    // Find first empty slot
    const slotIndex = parkingLots.findIndex(slot => !slot.occupied);

    if (slotIndex !== -1) {
        const now = new Date();
        const expiry = new Date(now.getTime() + duration * 60000); // Add minutes

        parkingLots[slotIndex] = {
            id: parkingLots[slotIndex].id,
            occupied: true,
            vehicleNo: vehicleNo.toUpperCase(),
            phone: phone,
            membership: membership,
            parkTime: now,
            expiryTime: expiry,
            notified: false
        };

        // Clear Form
        document.getElementById('vehicle-no').value = '';
        document.getElementById('owner-phone').value = '';

        updateDashboardStats();
        renderGrid();
    } else {
        alert("Parking is Full!");
    }
}

function removeVehicle(id) {
    const slotIndex = parkingLots.findIndex(s => s.id === id);
    const slot = parkingLots[slotIndex];

    if (slot.occupied) {
        // Save to history
        historyData.push({
            vehicleNo: slot.vehicleNo,
            phone: slot.phone,
            membership: slot.membership,
            parkTime: slot.parkTime.toLocaleTimeString(),
            exitTime: new Date().toLocaleTimeString(),
            status: 'Completed'
        });

        // Reset slot
        parkingLots[slotIndex] = {
            id: id,
            occupied: false,
            vehicleNo: null,
            phone: null,
            membership: null,
            parkTime: null,
            expiryTime: null,
            notified: false
        };

        updateDashboardStats();
        renderGrid();
    }
}

// --- UI Rendering ---
function updateDashboardStats() {
    const occupied = parkingLots.filter(s => s.occupied).length;
    document.getElementById('stat-occupied').innerText = occupied;
    document.getElementById('stat-available').innerText = totalSlots - occupied;
}

function renderGrid() {
    const grid = document.getElementById('parking-grid');
    grid.innerHTML = '';

    parkingLots.forEach(slot => {
        const div = document.createElement('div');
        div.className = `slot ${slot.occupied ? 'occupied' : ''}`;
        
        if (!slot.occupied) {
            div.innerHTML = `
                <div class="slot-id">SLOT - ${slot.id}</div>
                <div style="color: var(--success); font-weight: 500; margin-top: 20px;">Available</div>
            `;
        } else {
            div.innerHTML = `
                <div class="slot-id">SLOT - ${slot.id}</div>
                <span class="badge ${slot.membership}">${slot.membership}</span>
                <h4>${slot.vehicleNo}</h4>
                <p>📞 ${slot.phone}</p>
                <div class="timer" id="timer-${slot.id}">Calculating...</div>
                <button class="btn-remove" onclick="removeVehicle(${slot.id})">Checkout / Remove</button>
            `;
        }
        grid.appendChild(div);
    });
}

function renderHistory() {
    const tbody = document.getElementById('history-table-body');
    tbody.innerHTML = '';

    historyData.slice().reverse().forEach(record => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${record.vehicleNo}</strong></td>
            <td>${record.phone}</td>
            <td><span class="badge ${record.membership}">${record.membership}</span></td>
            <td>${record.parkTime}</td>
            <td>${record.exitTime}</td>
            <td class="text-green">${record.status}</td>
        `;
        tbody.appendChild(tr);
    });
}

// --- Real-Time Timer & WhatsApp Alert Simulation ---
function updateTimers() {
    const now = new Date();

    parkingLots.forEach(slot => {
        if (slot.occupied && slot.expiryTime) {
            const timeDiff = slot.expiryTime - now;
            const timerElement = document.getElementById(`timer-${slot.id}`);
            
            if (timeDiff <= 0) {
                if (timerElement) {
                    timerElement.innerText = "TIME OUT!";
                    timerElement.classList.add('alert');
                    timerElement.parentElement.classList.add('timeout');
                }
                
                // Trigger WhatsApp Notification just once
                if (!slot.notified) {
                    showWhatsAppAlert(slot.phone, slot.vehicleNo);
                    slot.notified = true;
                }
            } else {
                // Calculate Minutes and Seconds
                const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);
                
                if (timerElement) {
                    timerElement.innerText = `${minutes}m ${seconds}s left`;
                }
            }
        }
    });
}

// --- Toast Notification Logic ---
function showWhatsAppAlert(phone, vehicleNo) {
    const toast = document.getElementById('notification-toast');
    const msg = document.getElementById('toast-message');
    
    msg.innerHTML = `Message sent to <b>${phone}</b>: "Your parking time for ${vehicleNo} has expired!"`;
    toast.classList.remove('hidden');

    // Auto hide after 6 seconds
    setTimeout(closeToast, 6000);
}

function closeToast() {
    document.getElementById('notification-toast').classList.add('hidden');
}
