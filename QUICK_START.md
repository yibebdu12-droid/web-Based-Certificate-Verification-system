# 🚀 Quick Start Guide

## Step 1: Database Setup (One-time)
```bash
mysql -u root -p
# Enter password: yibe25
```
Then run:
```sql
source mysql2.sql
```
Or:
```bash
mysql -u root -p < mysql2.sql
```

## Step 2: Start Backend Server
```bash
cd backend
node index.js
```
✅ Should see: "Server running on port 5000" and "MySQL Connected"

## Step 3: Start Frontend (New Terminal)
```bash
cd frontend
npm start
```
✅ Browser opens at http://localhost:3000

## Step 4: Test the Application

### Switch Roles (Top-Right Buttons)
- 🎓 **Student** - View/download certificates, request corrections
- 👨‍💼 **Admin** - Register students, submit certificates, respond to corrections
- 🏢 **Organization** - Verify certificates by ID or QR code
- 🏛️ **Ministry** - Approve institutions, manage users

### Test Each Role

**Student Dashboard:**
1. Click "View Certificates" → Shows certificates for STU001
2. Click "Download" → Downloads first certificate
3. Click "Request Correction" → Enter CERT12345 and description
4. Click "Track Status" → Shows correction requests

**Admin Dashboard:**
1. Click "Register Students" → Enter name and email
2. Click "Submit Data" → Enter student ID, name, and course
3. Click "Respond to Corrects" → View and respond to corrections

**Organization Dashboard:**
1. Enter certificate ID: CERT12345
2. Click "Verify Certificate" → Shows validation result
3. Click "Scan QR Code" → Enter certificate ID to simulate scan

**Ministry Dashboard:**
1. Click "Approve Institutions" → View pending institutions
2. Click "Monitor Activities" → View verification logs
3. Click "Manage Users" → View all users
4. Click "Revoke" → Revoke user access

## Test Certificate IDs
- ✅ CERT12345 (Valid)
- ✅ 1508257 (Valid)
- ✅ 1507816 (Pending)
- ❌ INVALID123 (Not found)

## Troubleshooting

**Backend won't start?**
- Check MySQL is running
- Verify password in backend/index.js (default: yibe25)

**Frontend can't connect?**
- Ensure backend is running on port 5000
- Check browser console (F12) for errors

**Database errors?**
- Run mysql2.sql to create tables
- Check database name: certificate_system

## 📝 Check Console
- Browser Console (F12) → See API responses
- Backend Terminal → See incoming requests

## 🎉 You're Ready!
All buttons are functional and connected to the backend database.
