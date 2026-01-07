// DotsStudio - Main Script
// Handles state management, data persistence requiring localStorage, and page-specific logic

// ==========================================
// DATA MANAGEMENT
// ==========================================
class DataManager {
    constructor() {
        this.STORAGE_KEYS = {
            USERS: 'dott_users',
            DESIGNERS: 'dott_designers',
            BOOKINGS: 'dott_bookings',
            CURRENT_USER: 'dott_current_user',
            TEMP_BOOKING: 'dott_temp_booking'
        };

        this.init();
    }

    init() {
        // Initialize Users
        if (!localStorage.getItem(this.STORAGE_KEYS.USERS)) {
            const defaultUsers = [
                { firstName: 'John', lastName: 'Doe', email: 'john@example.com', phone: '1234567890', address: '123 Main St', password: 'password' }
            ];
            localStorage.setItem(this.STORAGE_KEYS.USERS, JSON.stringify(defaultUsers));
        }

        // Initialize Designers
        if (!localStorage.getItem(this.STORAGE_KEYS.DESIGNERS)) {
            const defaultDesigners = [
                { id: 1, name: 'Alice Johnson', specialty: 'Modern Minimalist', availability: ['09:00', '10:00', '14:00'] },
                { id: 2, name: 'Bob Smith', specialty: 'Traditional Elegance', availability: ['11:00', '15:00', '16:00'] },
                { id: 3, name: 'Carol Lee', specialty: 'Contemporary Fusion', availability: ['08:00', '12:00', '17:00'] }
            ];
            localStorage.setItem(this.STORAGE_KEYS.DESIGNERS, JSON.stringify(defaultDesigners));
        }

        // Initialize Bookings
        if (!localStorage.getItem(this.STORAGE_KEYS.BOOKINGS)) {
            const defaultBookings = [
                { id: 1, client: 'John Doe', email: 'john@example.com', phone: '1234567890', designer: 'Alice Johnson', date: '2026-01-02', time: '09:00', notes: 'Kitchen design', status: 'Confirmed' },
                { id: 2, client: 'Jane Smith', email: 'jane@example.com', phone: '0987654321', designer: 'Bob Smith', date: '2026-01-03', time: '11:00', notes: 'Living room', status: 'Pending' }
            ];
            localStorage.setItem(this.STORAGE_KEYS.BOOKINGS, JSON.stringify(defaultBookings));
        }
    }

    // --- Helpers ---
    _get(key) {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    }

    _set(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    // --- User Methods ---
    getUsers() { return this._get(this.STORAGE_KEYS.USERS) || []; }

    registerUser(user) {
        const users = this.getUsers();
        if (users.find(u => u.email === user.email)) return { success: false, message: 'Email already registered' };
        users.push(user);
        this._set(this.STORAGE_KEYS.USERS, users);
        this.login(user); // Auto login
        return { success: true };
    }

    updateUser(updatedUser) {
        let users = this.getUsers();
        const index = users.findIndex(u => u.email === updatedUser.email);
        if (index !== -1) {
            users[index] = updatedUser;
            this._set(this.STORAGE_KEYS.USERS, users);
            // Update current session if it's the logged-in user
            const currentUser = this.getCurrentUser();
            if (currentUser && currentUser.email === updatedUser.email) {
                this.login(updatedUser);
            }
            return { success: true };
        }
        return { success: false, message: 'User not found' };
    }

    login(user) {
        localStorage.setItem(this.STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    }

    logout() {
        localStorage.removeItem(this.STORAGE_KEYS.CURRENT_USER);
        localStorage.removeItem(this.STORAGE_KEYS.TEMP_BOOKING);
        // Redirect to Server-Side Logout to kill session
        window.location.href = 'LogoutServlet';
    }

    getCurrentUser() {
        return this._get(this.STORAGE_KEYS.CURRENT_USER);
    }

    // --- Designer Methods ---
    getDesigners() { return this._get(this.STORAGE_KEYS.DESIGNERS) || []; }

    addDesigner(designer) {
        const designers = this.getDesigners();
        designer.id = designers.length > 0 ? Math.max(...designers.map(d => d.id)) + 1 : 1;
        designers.push(designer);
        this._set(this.STORAGE_KEYS.DESIGNERS, designers);
    }

    updateDesigner(updatedDesigner) {
        let designers = this.getDesigners();
        const index = designers.findIndex(d => d.id === updatedDesigner.id);
        if (index !== -1) {
            designers[index] = updatedDesigner;
            this._set(this.STORAGE_KEYS.DESIGNERS, designers);
        }
    }

    deleteDesigner(id) {
        let designers = this.getDesigners().filter(d => d.id !== id);
        this._set(this.STORAGE_KEYS.DESIGNERS, designers);
    }

    // --- Booking Methods ---
    getBookings() { return this._get(this.STORAGE_KEYS.BOOKINGS) || []; }

    addBooking(booking) {
        const bookings = this.getBookings();
        booking.id = bookings.length > 0 ? Math.max(...bookings.map(b => b.id)) + 1 : 1;
        bookings.push(booking);
        this._set(this.STORAGE_KEYS.BOOKINGS, bookings);
        return booking;
    }

    updateBookingStatus(id, status) {
        const bookings = this.getBookings();
        const booking = bookings.find(b => b.id === id);
        if (booking) {
            booking.status = status;
            this._set(this.STORAGE_KEYS.BOOKINGS, bookings);
        }
    }

    deleteBooking(id) {
        const bookings = this.getBookings().filter(b => b.id !== id);
        this._set(this.STORAGE_KEYS.BOOKINGS, bookings);
    }

    // --- Booking Flow State ---
    getTempBooking() { return this._get(this.STORAGE_KEYS.TEMP_BOOKING) || {}; }

    updateTempBooking(data) {
        const current = this.getTempBooking();
        const updated = { ...current, ...data };
        this._set(this.STORAGE_KEYS.TEMP_BOOKING, updated);
        return updated;
    }

    clearTempBooking() {
        localStorage.removeItem(this.STORAGE_KEYS.TEMP_BOOKING);
    }
}

const db = new DataManager();

// ==========================================
// GLOBAL OVERRIDES
// ==========================================
// Force all alerts to use custom modal
const originalAlert = window.alert;
const originalConfirm = window.confirm;

window.alert = function (message) {
    if (window.showAlert) {
        window.showAlert(message);
    } else {
        originalAlert(message);
    }
};

window.confirm = function (message) {
    // Note: window.confirm is synchronous, but custom modals are async.
    // This override is risky for code expecting a return value immediately.
    // For legacy support, we might need to leave confirm alone or throw an error.
    // However, since we refactored our known confirm calls, this is a safety net.
    // Ideally, we shouldn't override confirm if we can't make it sync, 
    // but the user asked to "make custom alert for ALL alert".
    // 
    // BETTER APPROACH: override existing logic to use showConfirm where possible,
    // but for the global override, we can't easily make it async without breaking flow.
    // So we will only override ALERT for now to be safe, as confirm needs callbacks.
    if (window.showAlert) {
        // We cannot return true/false here. 
        // We will log a warning that confirm() was called and should be refactored.
        console.warn("Blocking synchronous confirm() called. converting to alert for safety.");
        window.showAlert(message);
        return false; // Default to false
    } else {
        return originalConfirm(message);
    }
};

// ==========================================
// PAGE LOGIC
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    setupNavigation();
    setupCurrentPage();
});

// Common Navigation Setup
function setupNavigation() {
    const user = db.getCurrentUser();
    // Check if user has ADMIN or DESIGNER role
    const hasDashboardAccess = (user && (user.role === 'ADMIN' || user.role === 'DESIGNER')) || sessionStorage.getItem('admin_logged_in') === 'true';

    // Elements
    const navLogin = document.getElementById('nav-login');
    const navDashboard = document.getElementById('nav-dashboard');

    // Dropdown Elements
    const navUserDropdown = document.getElementById('nav-user-dropdown');
    const userDropdownToggle = document.getElementById('user-dropdown-toggle');
    const dropdownMenu = document.querySelector('.dropdown-menu');
    const navLogoutDropdown = document.getElementById('nav-logout-dropdown');

    // Legacy/Admin Logout Button (if present outside dropdown)
    const navLogoutCustomer = document.getElementById('nav-logout-customer');

    // --- Reset Initial State ---
    if (navLogin) navLogin.style.display = 'inline-block';
    if (navUserDropdown) navUserDropdown.style.display = 'none';
    if (navDashboard) navDashboard.style.display = 'none';
    if (navLogoutCustomer) navLogoutCustomer.style.display = 'none';

    // --- Logic ---
    if (hasDashboardAccess) {
        if (navLogin) navLogin.style.display = 'none';
        if (navDashboard) navDashboard.style.display = 'inline-block';

        // Admin usually has a separate logout or uses the customer one repurposed
        if (navLogoutCustomer) {
            navLogoutCustomer.style.display = 'inline-block';
            // Clean old listeners
            const newLogout = navLogoutCustomer.cloneNode(true);
            navLogoutCustomer.parentNode.replaceChild(newLogout, navLogoutCustomer);

            newLogout.addEventListener('click', (e) => {
                e.preventDefault();
                sessionStorage.removeItem('admin_logged_in');
                db.logout(); // Call shared logout to kill server session
            });
        }

    } else if (user) {
        // Logged In Customer
        if (navLogin) navLogin.style.display = 'none';
        if (navDashboard) navDashboard.style.display = 'none';

        if (navUserDropdown && userDropdownToggle) {
            navUserDropdown.style.display = 'inline-block';
            userDropdownToggle.innerHTML = `${user.firstName} <i class="icon-arrow-down" style="font-size: 0.6em; margin-left: 5px;">▼</i>`;

            // --- Update Dropdown Links with Hashes ---
            if (dropdownMenu) {
                const dropdownLinks = dropdownMenu.querySelectorAll('a');
                dropdownLinks.forEach(link => {
                    if (link.textContent.includes('My Bookings')) link.href = 'profile.jsp#bookings';
                    if (link.textContent.includes('Profile Settings')) link.href = 'profile.jsp#settings';
                });
            }
            // ----------------------------------------

            // Toggle Dropdown
            // Remove old listeners to be safe
            const newToggle = userDropdownToggle.cloneNode(true);
            userDropdownToggle.parentNode.replaceChild(newToggle, userDropdownToggle);

            newToggle.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (dropdownMenu) dropdownMenu.classList.toggle('show');
            });

            // Close on click outside
            document.addEventListener('click', (e) => {
                if (navUserDropdown && !navUserDropdown.contains(e.target)) {
                    if (dropdownMenu) dropdownMenu.classList.remove('show');
                }
            });

            // Logout Logic (Dropdown Item)
            if (navLogoutDropdown) {
                const newLogoutDrop = navLogoutDropdown.cloneNode(true);
                navLogoutDropdown.parentNode.replaceChild(newLogoutDrop, navLogoutDropdown);

                newLogoutDrop.addEventListener('click', (e) => {
                    e.preventDefault();
                    db.logout();
                });
            }
        } else {
            // Fallback if dropdown elements are missing usually (e.g. old page version)
            // Try to use legacy logout if available
            if (navLogoutCustomer) {
                navLogoutCustomer.style.display = 'inline-block';
                const newLogout = navLogoutCustomer.cloneNode(true);
                navLogoutCustomer.parentNode.replaceChild(newLogout, navLogoutCustomer);
                newLogout.addEventListener('click', (e) => {
                    e.preventDefault();
                    db.logout();
                });
            }
        }

    } else {
        // Not Logged In
        // Default state is already set (Login visible)
    }
}

function setupCurrentPage() {
    const path = window.location.pathname;

    if (document.getElementById('landing')) {
        setupLanding();
    } else if (document.getElementById('booking-date-page')) {
        setupBookingDate();
    } else if (document.getElementById('booking-designer-page')) {
        setupBookingDesigner();
    } else if (document.getElementById('booking-time-page')) {
        setupBookingTime();
    } else if (document.getElementById('booking-summary-page')) {
        setupBookingSummary();
    } else if (document.getElementById('booking-confirmation-page')) {
        setupBookingConfirmation();
        // } else if (document.getElementById('admin-login-form')) {
        //    setupAdminLogin();
    } else if (document.getElementById('admin-dashboard-page')) {
        setupAdminDashboard();
    } else if (document.getElementById('profile-page')) {
        setupProfile();
    }
}

// ------------------------------------------
// 1. Landing Page
// ------------------------------------------
function setupLanding() {
    const user = db.getCurrentUser();
    const btn = document.getElementById('book-consultation-btn');
    if (btn) {
        btn.addEventListener('click', () => {
            if (user) {
                window.location.href = 'booking-date.jsp';
            } else {
                window.location.href = 'login.jsp';
            }
        });
    }

    // Login button visibility? 
    // Implementing a simple toggle for Login/Logout in nav if we were fancy
}

// ------------------------------------------
// 2. Login Page
// ------------------------------------------
// ------------------------------------------
// 3. Register Page - Handled Server Side (RegisterServlet)
// ------------------------------------------
// function setupRegister() { ... }

// ------------------------------------------
// 3. Register Page
// ------------------------------------------


// ------------------------------------------
// 4. Booking: Date
// ------------------------------------------
function setupBookingDate() {
    const user = db.getCurrentUser();
    if (!user) { window.location.href = 'login.jsp'; return; }

    const nextBtn = document.getElementById('next-to-designer');
    const input = document.getElementById('appointment-date');

    // Pre-fill if exists
    const temp = db.getTempBooking();
    if (temp.date) input.value = temp.date;

    nextBtn.addEventListener('click', () => {
        if (!input.value) { showAlert('Please select a date'); return; }
        db.updateTempBooking({ date: input.value });
        window.location.href = 'booking-designer.jsp';
    });
}

// ------------------------------------------
// 5. Booking: Designer
// ------------------------------------------
function setupBookingDesigner() {
    const user = db.getCurrentUser();
    if (!user) { window.location.href = 'login.jsp'; return; }

    const container = document.getElementById('designer-cards');
    container.innerHTML = '<p>Loading designers...</p>';

    fetch('api/designers')
        .then(res => res.json())
        .then(designers => {
            container.innerHTML = '';
            if (designers.length === 0) {
                container.innerHTML = '<p>No designers available at the moment.</p>';
                return;
            }

            designers.forEach(designer => {
                const card = document.createElement('div');
                card.className = 'card';
                // Note: API returns 'specialty', mock used 'specialty'. API 'name' vs mock 'name'. match seems ok.
                card.innerHTML = `<h3>${designer.name}</h3><p>${designer.specialty}</p>`;

                // Highlight selection
                const temp = db.getTempBooking();
                if (temp.designer === designer.name) card.classList.add('selected-card');

                card.addEventListener('click', () => {
                    db.updateTempBooking({ designer: designer.name });
                    window.location.href = 'booking-time.jsp';
                });
                container.appendChild(card);
            });
        })
        .catch(err => {
            console.error('Error fetching designers:', err);
            container.innerHTML = '<p>Error loading designers. Please try again later.</p>';
        });
}

// ------------------------------------------
// 6. Booking: Time
// ------------------------------------------
function setupBookingTime() {
    const user = db.getCurrentUser();
    if (!user) { window.location.href = 'login.jsp'; return; }

    const temp = db.getTempBooking();
    if (!temp.designer) { window.location.href = 'booking-designer.jsp'; return; }

    const container = document.getElementById('time-slots');
    container.innerHTML = '<p>Loading available times...</p>';

    // Fetch BOTH Designers (for configured slots) AND Availability (for booked slots)
    Promise.all([
        fetch('api/designers').then(res => res.json()),
        fetch(`api/availability?designer=${encodeURIComponent(temp.designer)}&date=${encodeURIComponent(temp.date)}`).then(res => res.json())
    ])
        .then(([designers, bookedTimes]) => {
            // Handle error response from designers API
            if (designers.error || !Array.isArray(designers)) {
                container.innerHTML = `<p style="color:red">Error: ${designers.error || 'Unable to load designers'}</p>`;
                return;
            }

            // Handle error response from availability API
            if (bookedTimes.error) {
                console.error("Availability Check Error:", bookedTimes.error);
                // Proceed but warn? Or assume no bookings? 
                // safest to assume empty array but log error
                bookedTimes = [];
            }

            const designerObj = designers.find(d => d.name === temp.designer);
            container.innerHTML = '';

            if (designerObj) {
                if (!designerObj.availability || designerObj.availability.length === 0) {
                    container.innerHTML = '<p>No availability found for this designer.</p>';
                    return;
                }

                let availableCount = 0;
                designerObj.availability.forEach(time => {
                    // Check if time is in bookedTimes
                    if (bookedTimes.includes(time)) {
                        // Skip or show as disabled
                        // For now, let's skip/hide as requested ("hide the time")
                        return;
                    }

                    availableCount++;
                    const slot = document.createElement('div');
                    slot.className = 'time-slot';
                    slot.textContent = time;
                    if (temp.time === time) slot.classList.add('selected');

                    slot.addEventListener('click', () => {
                        document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
                        slot.classList.add('selected');
                        db.updateTempBooking({ time: time });
                    });
                    container.appendChild(slot);
                });

                if (availableCount === 0) {
                    container.innerHTML = '<p>All slots are fully booked for this date.</p>';
                }

            } else {
                container.innerHTML = '<p>Designer configuration not found. Please select a designer again.</p>';
            }
        })
        .catch(err => {
            console.error(err);
            container.innerHTML = '<p>Error loading time slots.</p>';
        });

    document.getElementById('next-to-summary').addEventListener('click', () => {
        const currentTemp = db.getTempBooking(); // Re-fetch to get latest click
        if (!currentTemp.time) { showAlert('Please select a time slot'); return; }
        window.location.href = 'booking-summary.jsp';
    });
}

// ------------------------------------------
// 7. Booking: Summary
// ------------------------------------------
function setupBookingSummary() {
    const user = db.getCurrentUser();
    if (!user) { window.location.href = 'login.jsp'; return; }

    const temp = db.getTempBooking();

    document.getElementById('summary-name').textContent = `${user.firstName} ${user.lastName}`;
    document.getElementById('summary-email').textContent = user.email;
    document.getElementById('summary-designer').textContent = temp.designer;
    document.getElementById('summary-date').textContent = temp.date;
    document.getElementById('summary-time').textContent = temp.time;

    const phoneInput = document.getElementById('summary-phone');
    phoneInput.value = user.phone;

    const confirmBtn = document.getElementById('confirm-booking');
    confirmBtn.addEventListener('click', () => {
        confirmBtn.disabled = true;
        confirmBtn.textContent = "Processing...";

        const notes = document.getElementById('summary-notes').value;
        const phone = phoneInput.value;

        const bookingData = {
            client: `${user.firstName} ${user.lastName}`,
            email: user.email,
            phone: phone,
            designer: temp.designer,
            date: temp.date,
            time: temp.time,
            notes: notes
        };

        fetch('api/bookings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bookingData)
        })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    // Save locally just to keep the old confirmation page working if it reads from ID
                    // But the old page reads from DB.id. 
                    // We should pass the NEW ID to the confirmation page.
                    db.clearTempBooking();
                    window.location.href = `booking-confirmation.jsp?id=${data.id}`;
                } else {
                    showAlert('Booking failed: ' + (data.message || 'Unknown error'));
                    confirmBtn.disabled = false;
                    confirmBtn.textContent = "Confirm Booking";
                }
            })
            .catch(err => {
                console.error(err);
                showAlert('Error creating booking. Please try again.');
                confirmBtn.disabled = false;
                confirmBtn.textContent = "Confirm Booking";
            });
    });
}

// ------------------------------------------
// 8. Booking: Confirmation
// ------------------------------------------
function setupBookingConfirmation() {
    const params = new URLSearchParams(window.location.search);
    const id = parseInt(params.get('id'));
    if (!id) {
        showAlert('No booking ID provided', () => { window.location.href = 'index.jsp'; });
        return;
    }

    // Fetch from API to get the latest booking details
    fetch('api/bookings')
        .then(res => {
            if (res.status === 401) {
                showAlert("Session expired. Please log in again.", () => { window.location.href = 'login.jsp'; });
                throw new Error("Unauthorized");
            }
            return res.json();
        })
        .then(bookings => {
            if (!Array.isArray(bookings)) {
                console.error("Expected array but got:", bookings);
                if (bookings.error) {
                    showAlert("Error: " + bookings.error);
                } else {
                    showAlert("Unexpected server response. Please try again.");
                }
                return;
            }
            const booking = bookings.find(b => b.id === id);

            if (booking) {
                document.getElementById('confirm-id').textContent = booking.id;
                document.getElementById('confirm-name').textContent = booking.client;
                document.getElementById('confirm-email').textContent = booking.email;
                document.getElementById('confirm-phone').textContent = booking.phone;
                document.getElementById('confirm-designer').textContent = booking.designer;
                document.getElementById('confirm-date').textContent = booking.date;
                document.getElementById('confirm-time').textContent = booking.time;
                document.getElementById('confirm-notes').textContent = booking.notes || '-';
            } else {
                showAlert('Booking not found in your history. Please check "My Bookings" in your profile.');
            }
        })
        .catch(err => {
            console.error('Error fetching booking details:', err);
            showAlert('Unable to load booking details.');
        });

    document.getElementById('print-booking').addEventListener('click', () => window.print());
}

// ------------------------------------------
// 8.5. Profile Page
// ------------------------------------------
function setupProfile() {
    const user = db.getCurrentUser();
    if (!user) { window.location.href = 'login.jsp'; return; }

    // --- Tab Logic ---
    const tabs = document.querySelectorAll('.tab-btn');
    const sections = document.querySelectorAll('.tab-content');

    function switchTab(targetId) {
        tabs.forEach(t => t.classList.remove('active'));
        sections.forEach(s => {
            s.classList.remove('active');
            s.style.display = 'none';
        });

        const activeTab = document.querySelector(`.tab-btn[data-target="${targetId}"]`);
        const activeSection = document.getElementById(targetId === 'bookings' ? 'my-bookings-section' : 'profile-settings-section');

        if (activeTab && activeSection) {
            activeTab.classList.add('active');
            activeSection.classList.add('active');
            activeSection.style.display = 'block';
        }
    }

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.getAttribute('data-target');
            switchTab(target);
            // Update URL hash without jumping
            history.pushState(null, null, `#${target}`);
        });
    });

    // Check Hash on Load
    const hash = window.location.hash.replace('#', '');
    if (hash === 'settings') {
        switchTab('settings');
    } else {
        switchTab('bookings');
    }

    // --- Populate Settings Form ---
    document.getElementById('profile-firstname').value = user.firstName;
    document.getElementById('profile-lastname').value = user.lastName;
    document.getElementById('profile-email').value = user.email;
    document.getElementById('profile-phone').value = user.phone;
    document.getElementById('profile-address').value = user.address || '';

    // Handle Form Submit
    document.getElementById('profile-form').addEventListener('submit', (e) => {
        e.preventDefault();

        const firstName = document.getElementById('profile-firstname').value;
        const lastName = document.getElementById('profile-lastname').value;
        const phone = document.getElementById('profile-phone').value;
        const address = document.getElementById('profile-address').value;
        const password = document.getElementById('profile-password').value;

        const params = new URLSearchParams();
        params.append('firstName', firstName);
        params.append('lastName', lastName);
        params.append('phone', phone);
        params.append('address', address);
        if (password) {
            params.append('password', password);
        }

        fetch('UpdateProfileServlet', {
            method: 'POST',
            body: params
        })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    showAlert('Profile updated successfully!');
                    // Optionally update local user details if we want to keep `user` variable fresh without reload
                    user.firstName = firstName;
                    user.lastName = lastName;
                    user.phone = phone;
                    user.address = address;
                    // Password not stored in JS object usually
                } else {
                    showAlert('Error updating profile: ' + data.message);
                }
            })
            .catch(err => {
                console.error(err);
                showAlert('Error submitting update. Please try again.');
            });
    });

    // --- Populate Bookings List ---
    const bookingsList = document.getElementById('customer-bookings-list');
    bookingsList.innerHTML = '<p>Loading bookings...</p>';

    fetch('api/bookings')
        .then(res => res.json())
        .then(allBookings => {
            const bookings = allBookings.filter(b => b.email === user.email);
            bookingsList.innerHTML = '';

            if (bookings.length === 0) {
                bookingsList.innerHTML = '<p class="empty-state">No bookings found. <a href="booking-date.jsp">Book a consultation</a>.</p>';
            } else {
                bookings.forEach(booking => {
                    const card = document.createElement('div');
                    card.className = 'booking-card-item';
                    const statusClass = booking.status.toLowerCase();
                    card.innerHTML = `
                        <div class="booking-info">
                            <h4>${booking.designer}</h4>
                            <p>Date: ${booking.date} at ${booking.time}</p>
                            <p class="status-badge ${statusClass}">${booking.status}</p>
                        </div>
                    `;
                    bookingsList.appendChild(card);
                });
            }
        })
        .catch(err => {
            console.error(err);
            bookingsList.innerHTML = '<p style="color:red">Error loading bookings.</p>';
        });
}

// ------------------------------------------
// 9. Admin Login
// ------------------------------------------
// function setupAdminLogin() { ... removed ... }

// ------------------------------------------
// 10. Admin Dashboard
// ------------------------------------------
// ------------------------------------------
// 10. Admin Dashboard
// ------------------------------------------
function setupAdminDashboard() {
    const user = db.getCurrentUser();
    // Check using Unified Role OR Legacy (fallback)
    const hasAccess = (user && (user.role === 'ADMIN' || user.role === 'DESIGNER')) || sessionStorage.getItem('admin_logged_in') === 'true';

    if (!hasAccess) {
        showAlert("Access Denied: Authorized personnel only.", () => { window.location.href = 'login.jsp'; });
        return;
    }

    // Sidebar Navigation
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            document.querySelectorAll('.sidebar-nav .nav-item').forEach(i => i.classList.remove('active'));
            item.classList.add('active');

            document.querySelectorAll('.dashboard-section').forEach(s => s.classList.remove('active'));

            if (item.id === 'nav-overview') {
                document.getElementById('overview').classList.add('active');
                populateAdminOverview();
            } else if (item.id === 'nav-bookings') {
                document.getElementById('manage-bookings').classList.add('active');
                populateAdminBookings();
            } else if (item.id === 'nav-designers') {
                document.getElementById('manage-designers').classList.add('active');
                populateAdminDesigners();
            }
        });
    });

    document.getElementById('nav-logout').addEventListener('click', (e) => {
        e.preventDefault();
        sessionStorage.removeItem('admin_logged_in');
        db.logout(); // Call shared logout to kill server session
    });

    // Initial Load
    populateAdminOverview();

    // Setup Add/Promote Designer Button
    const addDesignerBtn = document.getElementById('add-designer-btn');
    const modal = document.getElementById('promote-modal');
    const closeModal = document.querySelector('.close-modal');
    const promoteForm = document.getElementById('promote-form');

    // Open Modal
    if (addDesignerBtn) {
        addDesignerBtn.textContent = "Promote User / Add"; // Rename button
        addDesignerBtn.addEventListener('click', () => {
            if (window.openPromoteModal) {
                window.openPromoteModal();
            } else {
                // Fallback if function not loaded yet
                modal.style.display = "block";
            }
        });
    }

    // Close Modal
    if (closeModal) {
        closeModal.addEventListener('click', () => {
            modal.style.display = "none";
        });
    }
    window.onclick = function (event) {
        if (event.target == modal) {
            modal.style.display = "none";
        }
    }

    // Autocomplete Logic
    // Autocomplete Logic
    const searchInput = document.getElementById('promote-search');
    const resultsList = document.getElementById('search-results');
    const emailInput = document.getElementById('promote-email');
    const newUserFields = document.getElementById('new-user-fields');

    // Initially hide new user fields (show only if email is new)
    if (newUserFields) newUserFields.style.display = 'none';

    let debounceTimer;
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            clearTimeout(debounceTimer);
            const term = e.target.value;
            if (term.length < 2) {
                resultsList.style.display = 'none';
                return;
            }

            debounceTimer = setTimeout(() => {
                fetch(`api/search-users?term=${encodeURIComponent(term)}`)
                    .then(res => res.json())
                    .then(data => {
                        resultsList.innerHTML = '';
                        if (data.error) {
                            console.error('Search API Error:', data.error);
                            // Optional: showAlert('Search Error: ' + data.error); 
                            return;
                        }
                        if (Array.isArray(data) && data.length > 0) {
                            resultsList.style.display = 'block';
                            data.forEach(email => {
                                const li = document.createElement('li');
                                li.textContent = email;
                                li.addEventListener('click', () => {
                                    emailInput.value = email;
                                    searchInput.value = email; // or clear?
                                    resultsList.style.display = 'none';
                                    if (newUserFields) newUserFields.style.display = 'none'; // Existing user
                                });
                                resultsList.appendChild(li);
                            });
                        } else {
                            resultsList.style.display = 'none';
                        }
                    })
                    .catch(err => console.error(err));
            }, 300);
        });
    }

    // Show fields if email is manually typed (assumption: if they type it, it might be new)
    if (emailInput) {
        emailInput.addEventListener('input', () => {
            if (newUserFields) newUserFields.style.display = 'block';
        });
    }

    // Role Dropdown Logic
    const roleSelect = document.getElementById('promote-role');
    const designerFields = document.getElementById('designer-fields');

    if (roleSelect && designerFields) {
        roleSelect.addEventListener('change', () => {
            if (roleSelect.value === 'ADMIN') {
                designerFields.style.display = 'none';
            } else {
                designerFields.style.display = 'block';
            }
        });
    }

    // Form Submit
    if (promoteForm) {
        promoteForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = emailInput.value;
            const role = roleSelect ? roleSelect.value : 'DESIGNER';
            const specialty = document.getElementById('promote-specialty').value;
            const availability = document.getElementById('promote-availability').value;

            const firstName = document.getElementById('promote-firstname').value;
            const lastName = document.getElementById('promote-lastname').value;
            const password = document.getElementById('promote-password').value;

            // Basic Validation
            if (role === 'DESIGNER' && (!specialty || !availability)) {
                showAlert("Specialty and Availability are required for Designers.");
                return;
            }

            let body = `email=${encodeURIComponent(email)}&role=${encodeURIComponent(role)}`;

            if (role === 'DESIGNER') {
                body += `&specialty=${encodeURIComponent(specialty)}&availability=${encodeURIComponent(availability)}`;
            }

            if (newUserFields && newUserFields.style.display !== 'none') {
                body += `&firstName=${encodeURIComponent(firstName)}&lastName=${encodeURIComponent(lastName)}&password=${encodeURIComponent(password)}`;
            }

            fetch('admin/approve-designer', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: body
            })
                .then(res => res.json())
                .then(data => {
                    if (data.success) {
                        showAlert(data.message);
                        modal.style.display = "none";
                        promoteForm.reset();
                        if (newUserFields) newUserFields.style.display = 'none';
                        populateAdminDesigners(); // Refresh list
                    } else {
                        showAlert('Error: ' + data.message);
                    }
                })
                .catch(err => {
                    console.error(err);
                    showAlert('An error occurred.');
                });
        });
    }
}

function populateAdminOverview() {
    fetch('api/bookings')
        .then(res => res.json())
        .then(bookings => {
            document.getElementById('total-bookings').textContent = bookings.length;

            // Use Local Date for "Today" comparison
            const now = new Date();
            const today = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');

            const upcomingCount = bookings.filter(b => b.date > today).length;
            document.getElementById('upcoming-appointments').textContent = upcomingCount;

            const todayCount = bookings.filter(b => b.date === today).length;
            document.getElementById('today-consultations').textContent = todayCount;
        })
        .catch(err => console.error('Error loading overview:', err));
}

// Global filter state
window.currentBookingFilter = 'all';

window.filterBookings = (scope) => {
    window.currentBookingFilter = scope;

    // Update active card visual
    document.querySelectorAll('.stat-card').forEach(card => card.classList.remove('active'));

    // Actually our IDs are: card-total, card-upcoming, card-today
    // Scope passed: 'all', 'upcoming', 'today'

    const cardId = scope === 'all' ? 'card-total' : `card-${scope}`;
    const card = document.getElementById(cardId);
    if (card) card.classList.add('active');

    // 1. Switch View to Bookings List
    const navBookings = document.getElementById('nav-bookings');
    if (navBookings) {
        // Manually trigger the click logic if event listeners are set up for tabs
        // Or manually toggle classes if we know the structure

        // Option A: Simulate Click (Simplest if listeners exist)
        // navBookings.click(); 

        // Option B: Explicitly Toggle Classes (More robust if click toggles visibility)
        document.querySelectorAll('.dashboard-section').forEach(s => s.classList.remove('active'));
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

        document.getElementById('manage-bookings').classList.add('active');
        navBookings.classList.add('active');
    }

    // 2. Fetch and Filter
    populateAdminBookings(scope);
};

function populateAdminBookings(filter = 'all') {
    const tbody = document.getElementById('bookings-tbody');
    tbody.innerHTML = '<tr><td colspan="8">Loading...</td></tr>';

    fetch('api/bookings')
        .then(res => res.json())
        .then(bookings => {
            console.log('Bookings fetched:', bookings.length);
            tbody.innerHTML = '';

            // Filter Logic
            // Manual YYYY-MM-DD to avoid locale issues
            const now = new Date();
            const today = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');

            console.log('Filter:', filter, 'Today:', today);

            let filteredBookings = bookings;

            if (filter === 'upcoming') {
                filteredBookings = bookings.filter(b => b.date > today);
            } else if (filter === 'today') {
                filteredBookings = bookings.filter(b => b.date === today);
            }

            console.log('Filtered Count:', filteredBookings.length);

            if (filteredBookings.length === 0) {
                tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding: 20px;">No ${filter === 'all' ? '' : filter} bookings found.</td></tr>`;
                return;
            }

            filteredBookings.forEach(booking => {
                const row = document.createElement('tr');
                const statusClass = (booking.status || 'Confirmed').toLowerCase();
                row.innerHTML = `
            <td><code class="id-badge">${booking.id}</code></td>
            <td>${booking.client}</td>
            <td>${booking.phone}</td>
            <td>${booking.designer}</td>
            <td>
                ${booking.date}
                <div style="font-size: 11px; color: #888; white-space: nowrap;">Created: ${booking.created || '-'}</div>
            </td>
            <td>${booking.time}</td>
            <td class="notes-cell" title="${booking.notes || ''}">${booking.notes ? (booking.notes.length > 30 ? booking.notes.substring(0, 30) + '...' : booking.notes) : '-'}</td>
            <td><span class="status-badge ${statusClass}">${booking.status}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn small edit" onclick="window.toggleBookingStatus(${booking.id}, '${booking.status}')" title="Toggle Status">✓ Status</button>
                    <button class="btn small delete" onclick="window.deleteBooking(${booking.id})" title="Delete">✕</button>
                </div>
            </td>
        `;
                tbody.appendChild(row);
            });
        })
        .catch(err => {
            console.error(err);
            tbody.innerHTML = '<tr><td colspan="8" style="color:red">Error loading bookings.</td></tr>';
        });
}
// Expose specific functions to window for onClick attributes (simpler for this refactor)
window.toggleBookingStatus = (id, currentStatus) => {
    const newStatus = currentStatus === 'Confirmed' ? 'Completed' : 'Confirmed';
    fetch(`api/bookings/update?id=${id}&status=${newStatus}`, { method: 'POST' })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                populateAdminBookings();
                populateAdminOverview();
            } else {
                showAlert('Error updating status: ' + data.message);
            }
        });
};
window.deleteBooking = (id) => {
    showConfirm('Delete booking?', () => {
        fetch(`api/bookings/update?id=${id}&action=delete`, { method: 'POST' })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    populateAdminBookings();
                    populateAdminOverview();
                } else {
                    showAlert('Error deleting booking: ' + data.message);
                }
            });
    });
};

function populateAdminDesigners() {
    const tbody = document.getElementById('designers-tbody');
    tbody.innerHTML = '<tr><td colspan="5">Loading...</td></tr>';

    // Fetch from Server
    fetch('api/designers?type=all')
        .then(res => res.json())
        .then(designers => {
            // Save to global scope for Edit function
            window.adminStaffList = designers;

            tbody.innerHTML = '';

            // Check for error object from server
            if (designers.error || !Array.isArray(designers)) {
                tbody.innerHTML = `<tr><td colspan="5" style="color:red">Error: ${designers.error || 'Invalid response'}</td></tr>`;
                return;
            }

            if (designers.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5">No staff found. Promote a user!</td></tr>';
                return;
            }

            designers.forEach(designer => {
                const row = document.createElement('tr');
                const isDesigner = (designer.role || '').toUpperCase() === 'DESIGNER';

                let specialtyHtml = '<span style="color: #ccc;">-</span>';
                let availabilityHtml = '<span style="color: #ccc;">-</span>';

                if (isDesigner) {
                    specialtyHtml = `<span class="specialty-badge">${designer.specialty || 'N/A'}</span>`;
                    if (designer.availability && designer.availability.length > 0) {
                        availabilityHtml = `<div class="time-tags">
                                ${designer.availability.map(time => `<span class="time-tag">${time}</span>`).join('')}
                            </div>`;
                    }
                }

                const roleBadgeClass = (designer.role || '').toUpperCase() === 'ADMIN' ? 'confirmed' : 'completed';

                row.innerHTML = `
                    <td>
                        <strong>${designer.name}</strong><br>
                        <small>${designer.email}</small>
                    </td>
                    <td><span class="status-badge ${roleBadgeClass}">${designer.role}</span></td>
                    <td>${specialtyHtml}</td>
                    <td>${availabilityHtml}</td>
                    <td>
                        <button class="btn small edit" onclick="window.editStaff(${designer.id})">Edit</button>
                        <button class="btn small delete" onclick="window.deleteStaff(${designer.id})">Delete</button>
                    </td>
                `;
                tbody.appendChild(row);
            });
        })
        .catch(err => {
            console.error('Error fetching staff:', err);
            tbody.innerHTML = '<tr><td colspan="5" style="color:red">Error loading staff.</td></tr>';
        });
}

window.deleteStaff = (id) => {
    showConfirm('Are you sure you want to delete this staff member? This action cannot be undone.', () => {
        fetch('admin/delete-staff', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: `id=${id}`
        })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    showAlert(data.message);
                    populateAdminDesigners(); // Refresh list
                } else {
                    showAlert('Error: ' + data.message);
                }
            })
            .catch(err => {
                console.error(err);
                showAlert('An error occurred during deletion.');
            });
    });
};

window.editStaff = (id) => {
    const staff = window.adminStaffList.find(x => x.id === id);
    if (!staff) return;

    const modal = document.getElementById('promote-modal');
    const form = document.getElementById('promote-form');
    // Ensure these IDs match your HTML
    const emailInput = document.getElementById('promote-email');
    const roleSelect = document.getElementById('promote-role');
    const specialtyInput = document.getElementById('promote-specialty');
    const availabilityInput = document.getElementById('promote-availability');
    const newUserFields = document.getElementById('new-user-fields');

    // Populate Form
    // Since we don't have first/last name separated in the JSON always perfect, 
    // and we identify by email, we focus on Role/Specialty/Availability.
    emailInput.value = staff.email;
    emailInput.readOnly = true; // Lock email for editing
    emailInput.style.backgroundColor = '#e9e9e9';

    roleSelect.value = (staff.role || 'DESIGNER').toUpperCase();
    specialtyInput.value = staff.specialty || '';
    availabilityInput.value = (staff.availability || []).join(', ');

    // Hide "New User" fields section as we are editing existing
    if (newUserFields) newUserFields.style.display = 'none';

    // Trigger role change logic to show/hide specialty fields
    roleSelect.dispatchEvent(new Event('change'));

    // Update Title and Button Text
    const modalTitle = modal.querySelector('h3');
    if (modalTitle) modalTitle.textContent = 'Edit Staff Member';

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.textContent = 'Save Changes';

    modal.style.display = 'block';
};

// Reset function for "Promote User" button
window.openPromoteModal = () => {
    const modal = document.getElementById('promote-modal');
    const form = document.getElementById('promote-form');
    const emailInput = document.getElementById('promote-email');
    const newUserFields = document.getElementById('new-user-fields');

    form.reset();

    emailInput.readOnly = false;
    emailInput.style.backgroundColor = '';

    // Ensure "New User" fields are potentially visible again
    if (newUserFields) newUserFields.style.display = 'none';

    const modalTitle = modal.querySelector('h3');
    if (modalTitle) modalTitle.textContent = 'Promote User / Add Staff';

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.textContent = 'Promote User';

    // Reset role logic
    const roleSelect = document.getElementById('promote-role');
    if (roleSelect) roleSelect.dispatchEvent(new Event('change'));

    modal.style.display = 'block';

    // Focus search
    const search = document.getElementById('promote-search');
    if (search) search.focus();
};
window.deleteDesigner = (id) => {
    showConfirm('Delete designer?', () => {
        db.deleteDesigner(id);
        populateAdminDesigners();
    });
};

// ==========================================
// Custom Alert/Confirm System
// ==========================================
window.showAlert = (message, callback) => {
    const modal = document.getElementById('custom-global-modal');
    const title = document.getElementById('custom-modal-title');
    const msg = document.getElementById('custom-modal-message');
    const footer = document.getElementById('custom-modal-footer');

    if (!modal) { alert(message); if (callback) callback(); return; }

    title.textContent = 'Alert';
    msg.textContent = message;

    footer.innerHTML = `<button class="custom-btn custom-btn-primary">OK</button>`;

    const btn = footer.querySelector('button');
    btn.onclick = () => {
        window.closeCustomModal();
        if (callback) callback();
    };

    modal.classList.add('show');
};

window.showConfirm = (message, onConfirm, onCancel) => {
    const modal = document.getElementById('custom-global-modal');
    const title = document.getElementById('custom-modal-title');
    const msg = document.getElementById('custom-modal-message');
    const footer = document.getElementById('custom-modal-footer');

    if (!modal) { if (confirm(message)) onConfirm(); else if (onCancel) onCancel(); return; }

    title.textContent = 'Confirm';
    msg.textContent = message;

    footer.innerHTML = `
        <button class="custom-btn custom-btn-secondary" id="custom-modal-cancel">Cancel</button>
        <button class="custom-btn custom-btn-primary" id="custom-modal-confirm">Confirm</button>
    `;

    document.getElementById('custom-modal-cancel').onclick = () => {
        window.closeCustomModal();
        if (onCancel) onCancel();
    };

    document.getElementById('custom-modal-confirm').onclick = () => {
        window.closeCustomModal();
        if (onConfirm) onConfirm();
    };

    modal.classList.add('show');
};

window.closeCustomModal = () => {
    const modal = document.getElementById('custom-global-modal');
    if (modal) modal.classList.remove('show');
};
