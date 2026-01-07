<%@ page contentType="text/html;charset=UTF-8" language="java" %>
    <!DOCTYPE html>
    <html lang="en">

    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Select Designer - DotsStudio</title>
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link
            href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700&family=Lato:wght@300;400;700&display=swap"
            rel="stylesheet">
        <link rel="stylesheet" href="style.css">
    </head>

    <body>
        <div id="app">
            <!-- Page detection ID -->
            <div id="booking-designer-page"></div>

            <section id="booking-designer" class="page active">

                <jsp:include page="header.jsp" />

                <div class="container">
                    <div class="booking-progress">
                        <div class="progress-track"></div>
                        <div class="progress-step completed">
                            <div class="step-circle">1</div>
                            <div class="step-label">Date</div>
                        </div>
                        <div class="progress-step active">
                            <div class="step-circle">2</div>
                            <div class="step-label">Designer</div>
                        </div>
                        <div class="progress-step">
                            <div class="step-circle">3</div>
                            <div class="step-label">Time</div>
                        </div>
                        <div class="progress-step">
                            <div class="step-circle">4</div>
                            <div class="step-label">Summary</div>
                        </div>
                    </div>
                    <h2>Select Designer</h2>
                    <div id="designer-cards" class="card-grid"></div>
                    <a href="booking-date.jsp" class="btn secondary">Back</a>
                </div>

                <jsp:include page="footer.jsp" />
            </section>
        </div>
        <script src="script.js?v=<%= System.currentTimeMillis() %>"></script>
    </body>

    </html>