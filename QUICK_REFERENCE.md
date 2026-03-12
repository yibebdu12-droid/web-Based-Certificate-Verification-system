# 🎯 Quick Reference Card

## 🚀 Start Commands

```bash
# Database Setup (One-time)
mysql -u root -p < mysql2.sql

# Start Backend
cd backend
node index.js

# Start Frontend (New Terminal)
cd frontend
npm start
```

---

## 🔗 URLs

| Service | URL | Expected Response |
|---------|-----|-------------------|
| Backend | http://localhost:5000 | "Server running and database connected" |
| Frontend | http://localhost:3000 | Dashboard interface |

---

## 🧪 Test Data

### Certificate IDs
```
CERT12345  ✅ Valid
1508257    ✅ Valid  
1507816    ⏳ Pending
INVALID123 ❌ Invalid
```

### User IDs
```
STU001  - Student (John Doe)
INST001 - Institution (Tech University)
USER001 - Admin User
```

---

## 🎭 Roles & Features

### 🎓 Student
- View Certificates
- Download Certificates
- Request Corrections
- Track Status

### 👨‍💼 Admin
- Register Students
- Submit Certificates
- View Corrections
- Respond to Requests

### 🏢 Organization
- Verify by ID
- Scan QR Code
- View Results

### 🏛️ Ministry
- Approve Institutions
- Monitor Activities
- Manage Users
- Revoke Access

---

## 🔌 API Quick Reference

```bash
# Student
GET  /api/student/certificates/:studentId
POST /api/student/correction

# Admin
POST /api/admin/register-student
POST /api/admin/submit-certificate

# Organization
GET  /api/organization/verify/:certificateId

# Ministry
GET  /api/ministry/institutions/pending
PUT  /api/ministry/users/revoke/:userId
```

---

## 🔧 Quick Fixes

### MySQL Not Found
```bash
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p < mysql2.sql
```

### Wrong Password
Edit `backend/index.js` line 11:
```javascript
password: "your_password"
```

### Port Already in Use
```bash
# Find process
netstat -ano | findstr :5000

# Kill process
taskkill /PID <PID> /F
```

### Database Exists
```bash
mysql -u root -p
DROP DATABASE certificate_system;
source mysql2.sql;
```

---

## 🐛 Debug Checklist

- [ ] MySQL service running?
- [ ] Database created?
- [ ] Backend shows "MySQL Connected"?
- [ ] Backend accessible at :5000?
- [ ] Frontend opens at :3000?
- [ ] Browser console (F12) clear?

---

## 📞 Help Files

| Issue | See File |
|-------|----------|
| Setup | STEP_BY_STEP_SETUP.md |
| Database | DATABASE_SETUP_GUIDE.md |
| Errors | TROUBLESHOOTING.md |
| API | API_TEST_GUIDE.md |
| Overview | README.md |

---

## ⚡ One-Line Commands

```bash
# Check MySQL
mysql -u root -p -e "SELECT 1"

# Check Database
mysql -u root -p -e "USE certificate_system; SHOW TABLES;"

# Check Backend
curl http://localhost:5000

# Check Frontend
start http://localhost:3000
```

---

## 🎨 Default Credentials

```
MySQL User: root
MySQL Pass: yibe25
Backend Port: 5000
Frontend Port: 3000
```

---

## 📊 Database Tables

1. certificates
2. students
3. correction_requests
4. institutions
5. users
6. verification_logs

---

## 🔄 Restart Everything

```bash
# Stop all terminals (Ctrl+C)
# Then:

# 1. Start MySQL
services.msc → MySQL → Start

# 2. Start Backend
cd backend && node index.js

# 3. Start Frontend
cd frontend && npm start
```

---

## ✅ Success Indicators

```
✅ Backend: "Server running on port 5000"
✅ Backend: "MySQL Connected"
✅ Frontend: Dashboard visible
✅ Buttons: Show alerts with data
✅ Console: API responses visible
```

---

## 🎯 Quick Test

1. Open http://localhost:3000
2. Click "Organization" (top-right)
3. Enter: CERT12345
4. Click "Verify Certificate"
5. Should see: "Certificate is valid" ✅

---

**Print this page for quick reference!**
