# 🎓 Educational Certificate Verification System

A full-stack web application for managing and verifying educational certificates with role-based dashboards for Students, Admins, Organizations, and Ministry of Education.

![System Status](https://img.shields.io/badge/status-active-success)
![Database](https://img.shields.io/badge/database-MySQL-blue)
![Backend](https://img.shields.io/badge/backend-Node.js%20%2B%20Express-green)
![Frontend](https://img.shields.io/badge/frontend-React-61dafb)

---

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Detailed Setup](#detailed-setup)
- [Documentation](#documentation)
- [API Endpoints](#api-endpoints)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)

---

## ✨ Features

### 🎓 Student Dashboard
- View all academic certificates
- Download digital certificates
- Request corrections for certificate errors
- Track correction request status

### 👨‍💼 Admin Dashboard
- Register new students
- Submit student certificate data
- View pending correction requests
- Respond to correction requests

### 🏢 Organization Dashboard
- Verify certificates by ID
- Scan QR codes for verification
- View detailed certificate information
- Real-time validation results

### 🏛️ Ministry of Education Dashboard
- Approve educational institutions
- Monitor verification activities
- Manage system users
- Revoke user access

---

## 🛠️ Tech Stack

**Frontend:**
- React 18
- React Router
- Fetch API for HTTP requests
- CSS-in-JS styling

**Backend:**
- Node.js
- Express.js
- MySQL2
- CORS
- UUID for unique IDs

**Database:**
- MySQL 8.0
- 6 normalized tables
- Sample test data included

---

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MySQL Server (v8.0 or higher)
- npm or yarn

### 1. Database Setup (Choose one method)

**Method A: Batch Script (Easiest)**
```bash
# Double-click this file
setup-database.bat
```

**Method B: Command Line**
```bash
mysql -u root -p < mysql2.sql
```

**Method C: MySQL Workbench**
- Open MySQL Workbench
- File → Open SQL Script → Select `mysql2.sql`
- Execute (⚡)

### 2. Start Backend
```bash
cd backend
node index.js
```
✅ Should see: "Server running on port 5000" and "MySQL Connected"

### 3. Start Frontend
```bash
cd frontend
npm start
```
✅ Browser opens at http://localhost:3000

### 4. Test the Application
- Use role switcher (top-right) to switch between roles
- Click any button to test features
- Check browser console (F12) for API responses

---

## 📖 Detailed Setup

For detailed setup instructions, see:
- **[STEP_BY_STEP_SETUP.md](STEP_BY_STEP_SETUP.md)** - Complete beginner-friendly guide
- **[DATABASE_SETUP_GUIDE.md](DATABASE_SETUP_GUIDE.md)** - Database setup options
- **[SETUP_INSTRUCTIONS.md](SETUP_INSTRUCTIONS.md)** - Technical setup guide

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [QUICK_START.md](QUICK_START.md) | Fast setup and testing guide |
| [STEP_BY_STEP_SETUP.md](STEP_BY_STEP_SETUP.md) | Detailed beginner guide |
| [DATABASE_SETUP_GUIDE.md](DATABASE_SETUP_GUIDE.md) | Database setup methods |
| [API_TEST_GUIDE.md](API_TEST_GUIDE.md) | API testing with curl/Postman |
| [IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md) | Technical implementation details |
| [TROUBLESHOOTING.md](TROUBLESHOOTING.md) | Common issues and solutions |

---

## 🔌 API Endpoints

### Student Endpoints
```
GET    /api/student/certificates/:studentId
GET    /api/student/download/:certificateId
POST   /api/student/correction
GET    /api/student/correction/:studentId
```

### Admin Endpoints
```
POST   /api/admin/register-student
POST   /api/admin/submit-certificate
GET    /api/admin/corrections/:institutionId
PUT    /api/admin/correction/:correctionId
```

### Organization Endpoints
```
GET    /api/organization/verify/:certificateId
POST   /api/organization/verify-qr
```

### Ministry Endpoints
```
GET    /api/ministry/institutions/pending
PUT    /api/ministry/institutions/approve/:institutionId
GET    /api/ministry/activities
GET    /api/ministry/users
PUT    /api/ministry/users/revoke/:userId
```

For detailed API documentation, see [API_TEST_GUIDE.md](API_TEST_GUIDE.md)

---

## 🧪 Testing

### Test Data Available

**Certificate IDs:**
- `CERT12345` - Valid certificate
- `1508257` - Valid certificate
- `1507816` - Pending certificate
- `INVALID123` - Invalid (for testing)

**Student ID:**
- `STU001` - John Doe

**Institution ID:**
- `INST001` - Tech University (Approved)
- `INST002` - Business College (Pending)
- `INST003` - Science Academy (Pending)

### Testing Each Role

**Student:**
1. Switch to Student role
2. Click "View Certificates" → Should show 3 certificates
3. Click "Download" → Should download first certificate
4. Click "Request Correction" → Enter CERT12345 and description
5. Click "Track Status" → Should show correction requests

**Admin:**
1. Switch to Admin role
2. Click "Register Students" → Enter name and email
3. Click "Submit Data" → Enter student info
4. Click "Respond to Corrects" → View and respond

**Organization:**
1. Switch to Organization role
2. Enter certificate ID: `CERT12345`
3. Click "Verify Certificate" → Should show valid
4. Try invalid ID: `INVALID123` → Should show invalid

**Ministry:**
1. Switch to Ministry role
2. Click "Approve Institutions" → View pending
3. Click "Monitor Activities" → View logs
4. Click "Manage Users" → View all users

---

## 🔧 Troubleshooting

### Common Issues

**"mysql is not recognized"**
- Add MySQL to PATH or use full path
- See [TROUBLESHOOTING.md](TROUBLESHOOTING.md#1-mysql-is-not-recognized)

**"Access denied"**
- Check password in `backend/index.js` (default: `yibe25`)
- See [TROUBLESHOOTING.md](TROUBLESHOOTING.md#2-error-1045-access-denied)

**"Can't connect to MySQL server"**
- Start MySQL service: `services.msc` → MySQL → Start
- See [TROUBLESHOOTING.md](TROUBLESHOOTING.md#3-error-2003-cant-connect)

**Backend connection failed**
- Verify MySQL is running
- Check password matches
- Ensure database exists
- See [TROUBLESHOOTING.md](TROUBLESHOOTING.md#5-backend-database-connection-failed)

**Frontend errors**
- Ensure backend is running first
- Check `http://localhost:5000`
- See [TROUBLESHOOTING.md](TROUBLESHOOTING.md#6-frontend-failed-to-fetch)

For complete troubleshooting guide, see [TROUBLESHOOTING.md](TROUBLESHOOTING.md)

---

## 📁 Project Structure

```
certificate-system/
├── backend/
│   ├── controllers/
│   │   └── certificateController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   └── Certificate.js
│   ├── index.js              # Main backend server
│   ├── db.js                 # Database connection
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── Dashboard.js      # Main dashboard component
│   │   ├── Login.js
│   │   ├── Verification.js
│   │   └── App.js
│   └── package.json
├── mysql2.sql                # Database schema and data
├── setup-database.bat        # Database setup script
├── start-backend.bat         # Backend start script
├── start-frontend.bat        # Frontend start script
└── Documentation files
```

---

## 🔐 Security Notes

- Default MySQL password: `yibe25` (change in production)
- CORS enabled for development (configure for production)
- No authentication implemented (add for production)
- SQL injection prevention via parameterized queries
- Input validation needed for production use

---

## 🚀 Deployment

For production deployment:

1. **Update MySQL credentials** in `backend/index.js`
2. **Configure CORS** for your domain
3. **Add authentication** (JWT recommended)
4. **Use environment variables** for sensitive data
5. **Enable HTTPS**
6. **Set up proper error handling**
7. **Add input validation**
8. **Configure production database**

---

## 📝 Database Schema

### Tables (6)

1. **certificates** - Certificate records
2. **students** - Student information
3. **correction_requests** - Correction tracking
4. **institutions** - Educational institutions
5. **users** - System users
6. **verification_logs** - Activity logs

For detailed schema, see [mysql2.sql](mysql2.sql)

---

## 🤝 Contributing

This is a demonstration project. For improvements:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

## 📄 License

This project is for educational purposes.

---

## 👥 Roles and Permissions

| Role | Permissions |
|------|-------------|
| Student | View certificates, download, request corrections |
| Admin | Register students, submit certificates, respond to corrections |
| Organization | Verify certificates, scan QR codes |
| Ministry | Approve institutions, manage users, monitor activities |

---

## 🎯 Features Roadmap

- [ ] User authentication and authorization
- [ ] PDF certificate generation
- [ ] QR code generation and scanning
- [ ] Email notifications
- [ ] Advanced search and filtering
- [ ] Data export functionality
- [ ] Audit logs
- [ ] Multi-language support
- [ ] Mobile responsive design
- [ ] Real-time notifications

---

## 📞 Support

For issues and questions:

1. Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
2. Review [STEP_BY_STEP_SETUP.md](STEP_BY_STEP_SETUP.md)
3. Check browser console (F12) for errors
4. Check backend terminal for error messages

---

## ✅ Success Checklist

Before reporting issues, verify:

- [ ] MySQL service is running
- [ ] Database `certificate_system` exists
- [ ] Backend shows "MySQL Connected"
- [ ] Backend accessible at http://localhost:5000
- [ ] Frontend opens at http://localhost:3000
- [ ] Role switcher buttons work
- [ ] Browser console shows no errors

---

## 🎉 Acknowledgments

Built with:
- React for frontend
- Express.js for backend
- MySQL for database
- Love for education technology

---

## 📊 System Requirements

**Minimum:**
- Windows 10 or higher
- 4GB RAM
- Node.js 14+
- MySQL 8.0+
- Modern web browser

**Recommended:**
- Windows 11
- 8GB RAM
- Node.js 18+
- MySQL 8.0+
- Chrome/Firefox latest

---

**Made with ❤️ for Educational Certificate Management**
