# Auto Care Agency - Community Service Project (VIT-B)

Doorstep car-servicing platform: Spring Boot REST API + Next.js (React) website.

## Frontend updates

- The responsive homepage uses a full-width garage hero, workshop icons, and a yellow, charcoal, and white palette. The same styling carries through sign-in, booking, and the customer, mechanic, and admin dashboards.
- All six services can be booked directly from the homepage. AutoCare carries the selected service through sign-in or account creation and opens the booking form with it preselected.
- The booking calendar shows date-by-date pricing for doorstep and partner workshop visits. **Select lowest-price day** chooses the cheapest listed date for the current service and location, and the quote updates when the selection changes.

## Run (needs JDK 25+, Maven 3.9+, Node 18+)
    ./run-backend.sh      # http://localhost:8080  (H2 database, demo data auto-created)
    ./run-frontend.sh     # http://localhost:3000

## Demo logins
| Role | Email | Password |
|---|---|---|
| Customer | customer@autocare.in | Customer@123 |
| Mechanic | mechanic@autocare.in | Mechanic@123 |
| Admin | admin@autocare.in | Admin@123 |

## Demo flow (use it to capture your report screenshots)
1. Customer: Select a service on the homepage, sign in, choose doorstep or workshop, and use **Select lowest-price day** to compare the quote before confirming. A mechanic is auto-assigned.
2. Mechanic: Start job -> upload OLD part and NEW part photo -> Complete job (button stays locked until both exist).
3. Customer: My Bookings shows the timeline and the part photos.
4. Admin: stats, mechanic approval, reassignment, telematics alerts.

MySQL instead of H2: `mvn spring-boot:run -Dspring-boot.run.profiles=mysql` (edit credentials in application-mysql.properties).
Change `autocare.jwt.secret` in application.properties before any real deployment.
