# Setup Instructions for Educational Certificate Verification System

## Prerequisites
- Node.js installed
- MySQL installed and running
- MySQL credentials (default: root/yibe25)

## Database Setup

1. **Create and populate the database:**
   ```bash
   mysql -u root -p < mysql2.sql
   ```
   Or manually run the SQL commands in `mysql2.sql` using MySQL Workbench or command line.

2. **Verify database creation:**
   ```bash
   mysql -u root -p
   USE certificate_system;
   SHOW TABLES;
   ```

## Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies (if not already installed):**
   ```bash
   npm install
   ```

3. **Update database credentials in `backend/index.js` if needed:**
   - Default: host: "localhost", user: "root", password: "yibe25"

4. **Start the backend server:**
   ```bash
   node index.js
   ```
   
   You should see: "Server running on port 5000" and "MySQL Connected"

## Frontend Setup

1. **Navigate to frontend directory (in a new terminal):**
   ```bash
   cd frontend
   ```

2. **Install dependencies (if not already installed):**
   ```bash
   npm install
   ```

3. **Start the frontend development server:**
   ```bash
   npm start
   ```
   
   The app should open at http://localhost:3000

## Testing the Application

### Role Switcher
- Use the buttons in the top-right corner to switch between roles:
  - **Student** - View/download certificates, request corrections, track status
  - **Admin** - Register students, submit certificates, respond to corrections
  - **Organization** - Verify certificates by ID or QR code
  - **Ministry** - Approve institutions, monitor activities, manage users

### Student Dashboard Features
1. **View Certificates** - Shows all certificates for student ID: STU001
2. **Download Certificate** - Downloads the first available certificate
3. **Request Correction** - Submit a correction request with certificate ID and description
4. **Track Correction** - View all correction requests and their status

### Admin Dashboard Features
1. **Register Students** - Add new students to the system
2. **Submit Data** - Create new certificates for students
3. **Respond to Corrections** - View and respond to pending correction requests

### Organization Dashboard Features
1. **Scan QR Code** - Verify certificate using QR code data (simulated with prompt)
2. **Verify Certificate** - Enter certificate ID to verify authenticity
   - Try: CERT12345, 1508257, or 1507816

### Ministry Dashboard Features
1. **Approve Institutions** - View and approve pending educational institutions
2. **Monitor Activities** - View verification activity logs
3. **Manage Users** - View all registered users
4. **Revoke User** - Revoke access for specific users

## API Endpoints

### Student Endpoints
- GET `/api/student/certificates/:studentId` - Get student certificates
- GET `/api/student/download/:certificateId` - Download certificate
- POST `/api/student/correction` - Submit correction request
- GET `/api/student/correction/:studentId` - Track corrections

### Admin Endpoints
- POST `/api/admin/register-student` - Register new student
- POST `/api/admin/submit-certificate` - Submit certificate data
- GET `/api/admin/corrections/:institutionId` - Get correction requests
- PUT `/api/admin/correction/:correctionId` - Respond to correction

### Organization Endpoints
- GET `/api/organization/verify/:certificateId` - Verify certificate by ID
- POST `/api/organization/verify-qr` - Verify certificate by QR code

### Ministry Endpoints
- GET `/api/ministry/institutions/pending` - Get pending institutions
- PUT `/api/ministry/institutions/approve/:institutionId` - Approve institution
- GET `/api/ministry/activities` - Get verification activities
- GET `/api/ministry/users` - Get all users
- PUT `/api/ministry/users/revoke/:userId` - Revoke user access

## Sample Test Data

### Certificate IDs to test:
- CERT12345 (John Doe - Web Development)
- 1508257 (John Doe - BSc in Information System)
- 1507816 (John Doe - Cisco Networking)

### Student ID:
- STU001 (John Doe)

### Institution ID:
- INST001 (Tech University)

## Troubleshooting

### Backend won't start:
- Check MySQL is running
- Verify database credentials in `backend/index.js`
- Ensure port 5000 is not in use

### Frontend can't connect to backend:
- Verify backend is running on port 5000
- Check CORS is enabled in backend
- Check browser console for errors

### Database errors:
- Ensure all tables are created (run mysql2.sql)
- Check MySQL user has proper permissions
- Verify database name is "certificate_system"

## Notes
- All buttons are now functional and connected to backend APIs
- Data is fetched from MySQL database
- Real-time updates when switching between roles
- Console logs show detailed API responses for debugging
