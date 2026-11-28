# Auto Care Agency - Community Service Project (VIT-B)

Doorstep car-servicing platform: Spring Boot REST API + Next.js (React) website.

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
1. Customer: Book Service -> pick a Value (mid-week) day -> confirm. A mechanic is auto-assigned.
2. Mechanic: Start job -> upload OLD part and NEW part photo -> Complete job (button stays locked until both exist).
3. Customer: My Bookings shows the timeline and the part photos.
4. Admin: stats, mechanic approval, reassignment, telematics alerts.

MySQL instead of H2: `mvn spring-boot:run -Dspring-boot.run.profiles=mysql` (edit credentials in application-mysql.properties).
Change `autocare.jwt.secret` in application.properties before any real deployment.
