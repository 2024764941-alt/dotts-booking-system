<%@ page import="com.dottstudio.model.User" %>
    <% User user=(User) session.getAttribute("user"); if (user==null) { response.sendRedirect("login.jsp"); return; }
        boolean isAdmin="admin" .equalsIgnoreCase(user.getRole()); %>
        <!DOCTYPE html>
        <html lang="en">

        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Admin Dashboard - DotsStudio</title>
            <link rel="preconnect" href="https://fonts.googleapis.com">
            <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
            <link
                href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700&family=Lato:wght@300;400;700&display=swap"
                rel="stylesheet">
            <link rel="stylesheet" href="style.css?v=<%= System.currentTimeMillis() %>">
        </head>

        <body>
            <div id="app">
                <!-- Sync Session User to LocalStorage for script.js compatibility -->
                <script>
                    const sessionUser = {
                        firstName: "<%= user.getFirstName() %>",
                        lastName: "<%= user.getLastName() %>",
                        email: "<%= user.getEmail() %>",
                        role: "<%= user.getRoleName() %>", // Ensure this matches 'ADMIN' or 'DESIGNER'
                        id: <%= user.getId() %>
            };
                    localStorage.setItem('dott_current_user', JSON.stringify(sessionUser));

                    // Also set legacy flag if needed
                    if (sessionUser.role === 'ADMIN') {
                        sessionStorage.setItem('admin_logged_in', 'true');
                    }
                </script>
                <div id="admin-dashboard-page"></div>

                <section id="admin-dashboard" class="page active">
                    <div class="dashboard">
                        <!-- Sidebar Navigation -->
                        <aside class="sidebar">
                            <div class="sidebar-header">
                                <div class="sidebar-logo">DotsStudio</div>
                                <div class="sidebar-subtitle">
                                    <%= isAdmin ? "Admin Panel" : "Designer Panel" %>
                                </div>
                            </div>

                            <nav class="sidebar-nav">
                                <a href="#" id="nav-overview" class="nav-item active">
                                    <span class="nav-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                                            stroke="currentColor" stroke-width="2">
                                            <rect x="3" y="3" width="7" height="7" />
                                            <rect x="14" y="3" width="7" height="7" />
                                            <rect x="14" y="14" width="7" height="7" />
                                            <rect x="3" y="14" width="7" height="7" />
                                        </svg></span>
                                    <span class="nav-label">Overview</span>
                                </a>
                                <a href="#" id="nav-bookings" class="nav-item">
                                    <span class="nav-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                                            stroke="currentColor" stroke-width="2">
                                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                            <polyline points="14 2 14 8 20 8" />
                                            <line x1="16" y1="13" x2="8" y2="13" />
                                            <line x1="16" y1="17" x2="8" y2="17" />
                                            <line x1="10" y1="9" x2="8" y2="9" />
                                        </svg></span>
                                    <span class="nav-label">Bookings</span>
                                </a>
                                <% if (isAdmin) { %>
                                    <a href="#" id="nav-designers" class="nav-item">
                                        <span class="nav-icon"><svg width="20" height="20" viewBox="0 0 24 24"
                                                fill="none" stroke="currentColor" stroke-width="2">
                                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                                <circle cx="9" cy="7" r="4" />
                                                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                                                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                            </svg></span>
                                        <span class="nav-label">Staff</span>
                                    </a>
                                    <% } %>
                            </nav>

                            <div class="sidebar-footer">
                                <a href="index.jsp" class="nav-item">
                                    <span class="nav-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                                            stroke="currentColor" stroke-width="2">
                                            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                                            <polyline points="9 22 9 12 15 12 15 22" />
                                        </svg></span>
                                    <span class="nav-label">Home</span>
                                </a>
                                <a href="#" id="nav-logout" class="nav-item logout">
                                    <span class="nav-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                                            stroke="currentColor" stroke-width="2">
                                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                            <polyline points="16 17 21 12 16 7" />
                                            <line x1="21" y1="12" x2="9" y2="12" />
                                        </svg></span>
                                    <span class="nav-label">Logout</span>
                                </a>
                            </div>
                        </aside>

                        <!-- Main Content Area -->
                        <main class="main-content">

                            <!-- Dashboard Overview Section -->
                            <div id="overview" class="dashboard-section active">
                                <div class="section-header">
                                    <h2>Dashboard Overview</h2>
                                    <p class="section-subtitle">Real-time statistics and insights</p>
                                </div>

                                <!-- Inline CSS for Interactive Cards -->
                                <style>
                                    .stat-card {
                                        cursor: pointer;
                                        transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s;
                                    }

                                    .stat-card:hover {
                                        transform: translateY(-2px);
                                        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
                                    }

                                    .stat-card.active {
                                        border: 2px solid var(--accent-color, #c6a87c);
                                        background-color: var(--secondary-color, #f9f9f9);
                                    }
                                </style>

                                <div class="stats">
                                    <div class="stat-card active" id="card-total" onclick="filterBookings('all')">
                                        <div class="stat-icon"><svg width="24" height="24" viewBox="0 0 24 24"
                                                fill="none" stroke="currentColor" stroke-width="2">
                                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                                <polyline points="14 2 14 8 20 8" />
                                                <line x1="16" y1="13" x2="8" y2="13" />
                                                <line x1="16" y1="17" x2="8" y2="17" />
                                                <line x1="10" y1="9" x2="8" y2="9" />
                                            </svg></div>
                                        <div class="stat-info">
                                            <h3>Total Bookings</h3>
                                            <p id="total-bookings" class="stat-value">0</p>
                                        </div>

                                    </div>

                                    <div class="stat-card" id="card-upcoming" onclick="filterBookings('upcoming')">
                                        <div class="stat-icon"><svg width="24" height="24" viewBox="0 0 24 24"
                                                fill="none" stroke="currentColor" stroke-width="2">
                                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                                <line x1="16" y1="2" x2="16" y2="6" />
                                                <line x1="8" y1="2" x2="8" y2="6" />
                                                <line x1="3" y1="10" x2="21" y2="10" />
                                            </svg></div>
                                        <div class="stat-info">
                                            <h3>Upcoming</h3>
                                            <p id="upcoming-appointments" class="stat-value">0</p>
                                        </div>

                                    </div>

                                    <div class="stat-card" id="card-today" onclick="filterBookings('today')">
                                        <div class="stat-icon"><svg width="24" height="24" viewBox="0 0 24 24"
                                                fill="none" stroke="currentColor" stroke-width="2">
                                                <circle cx="12" cy="12" r="10" />
                                                <polyline points="12 6 12 12 16 14" />
                                            </svg></div>
                                        <div class="stat-info">
                                            <h3>Today</h3>
                                            <p id="today-consultations" class="stat-value">0</p>
                                        </div>

                                    </div>
                                </div>
                            </div>

                            <!-- Manage Bookings Section -->
                            <div id="manage-bookings" class="dashboard-section">
                                <div class="section-header">
                                    <h2>Manage Bookings</h2>
                                    <p class="section-subtitle">View and update booking statuses</p>
                                </div>
                                <div class="table-wrapper">
                                    <table class="modern-table">
                                        <thead>
                                            <tr>
                                                <th>ID</th>
                                                <th>Client</th>
                                                <th>Contact</th>
                                                <th>Designer</th>
                                                <th>Date</th>
                                                <th>Time</th>
                                                <th>Notes</th>
                                                <th>Status</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody id="bookings-tbody">
                                            <!-- Bookings populated here -->
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <!-- Manage Staff Section -->
                            <div id="manage-designers" class="dashboard-section">
                                <div class="section-header">
                                    <h2>Manage Staff</h2>
                                    <button id="add-designer-btn" class="btn small">Promote User</button>
                                </div>
                                <div class="table-wrapper">
                                    <table class="modern-table">
                                        <thead>
                                            <tr>
                                                <th>Name</th>
                                                <th>Role</th>
                                                <th>Specialty</th>
                                                <th>Availability</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody id="designers-tbody">
                                            <!-- Staff populated here -->
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                        </main>
                    </div>
                </section>

                <!-- Promote User Modal -->
                <div id="promote-modal" class="modal">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h3>Promote User</h3>
                            <span class="close-modal">&times;</span>
                        </div>
                        <div class="modal-body">
                            <form id="promote-form">
                                <div class="form-group">
                                    <label for="promote-search">Search User (Email)</label>
                                    <input type="text" id="promote-search" placeholder="Type email..."
                                        autocomplete="off">
                                    <ul id="search-results" class="autocomplete-results"></ul>
                                </div>

                                <div class="form-group">
                                    <label for="promote-email">Selected Email (or New)</label>
                                    <input type="email" id="promote-email" required>
                                </div>

                                <div class="form-group">
                                    <label for="promote-role">Role</label>
                                    <select id="promote-role" required>
                                        <option value="DESIGNER">Designer</option>
                                        <option value="ADMIN">Admin</option>
                                    </select>
                                </div>

                                <div id="new-user-fields">
                                    <p style="font-size: 0.9em; color: #666; margin-bottom: 10px;">New User Details
                                        (Required if email is new)</p>
                                    <div class="form-group">
                                        <label for="promote-firstname">First Name</label>
                                        <input type="text" id="promote-firstname" placeholder="John">
                                    </div>
                                    <div class="form-group">
                                        <label for="promote-lastname">Last Name</label>
                                        <input type="text" id="promote-lastname" placeholder="Doe">
                                    </div>
                                    <div class="form-group">
                                        <label for="promote-password">Password</label>
                                        <input type="password" id="promote-password" placeholder="********">
                                    </div>
                                </div>

                                <div id="designer-fields">
                                    <div class="form-group">
                                        <label for="promote-specialty">Specialty</label>
                                        <input type="text" id="promote-specialty" placeholder="e.g. Modern, Gothic">
                                    </div>

                                    <div class="form-group">
                                        <label for="promote-availability">Availability (comma separated)</label>
                                        <input type="text" id="promote-availability" placeholder="e.g. 09:00, 14:00">
                                    </div>
                                </div>

                                <div class="form-actions">
                                    <button type="submit" class="btn primary">Promote User</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
                <!-- End Modal -->
            </div>

            <!-- Custom Global Modal -->
            <div id="custom-global-modal" class="custom-global-modal">
                <div class="custom-global-modal-content">
                    <div class="custom-global-modal-header">
                        <h3 id="custom-modal-title">Alert</h3>
                    </div>
                    <div class="custom-global-modal-body">
                        <p id="custom-modal-message">Message goes here.</p>
                    </div>
                    <div class="custom-global-modal-footer" id="custom-modal-footer">
                        <button class="custom-btn custom-btn-primary" onclick="window.closeCustomModal()">OK</button>
                    </div>
                </div>
            </div>

            <script src="script.js?v=<%= System.currentTimeMillis() %>"></script>
        </body>

        </html>