# 📋 Step-by-Step Setup Guide (Complete Beginner Friendly)

## 🎯 Goal
Set up the database and run the Educational Certificate Verification System

---

## Part 1: Database Setup (Choose ONE method)

### 🌟 EASIEST METHOD: Double-Click Setup

1. **Find the file** `setup-database.bat` in your project folder
2. **Double-click** it
3. **Enter password** when prompted (default: `yibe25`)
4. **Press Enter**
5. **Done!** You should see "SUCCESS! Database setup complete!"

---

### 📝 ALTERNATIVE: Command Prompt Method

#### Step 1: Open Command Prompt
- Press `Windows Key + R` on your keyboard
- Type: `cmd`
- Press Enter
- A black window will open

#### Step 2: Go to Your Project Folder
Type this command (replace with your actual path):
```bash
cd C:\Users\YourName\Desktop\your-project-folder
```

Example:
```bash
cd C:\Users\John\Desktop\certificate-system
```

Press Enter

#### Step 3: Run Database Setup
Type this command:
```bash
mysql -u root -p < mysql2.sql
```

Press Enter

#### Step 4: Enter Password
- Type your MySQL password (default: `yibe25`)
- **Note:** You won't see the password as you type (this is normal)
- Press Enter

#### Step 5: Verify Success
If successful, you'll return to the command prompt with no errors.

---

### 🖥️ VISUAL METHOD: MySQL Workbench

#### Step 1: Open MySQL Workbench
- Click Windows Start button
- Search for "MySQL Workbench"
- Click to open

#### Step 2: Connect to Database
- You'll see a box with "Local instance MySQL80" (or similar)
- Click on it
- Enter your password if prompted

#### Step 3: Open SQL File
- Click `File` menu at the top
- Click `Open SQL Script...`
- Navigate to your project folder
- Click on `mysql2.sql`
- Click `Open`

#### Step 4: Run the Script
- You'll see the SQL code in the editor
- Click the lightning bolt icon (⚡) at the top
- Or press `Ctrl + Shift + Enter`
- Wait a few seconds

#### Step 5: Check Results
- Look at the bottom panel - you should see "Action Output"
- Should show multiple "Query OK" messages
- In the left sidebar, click "Schemas"
- Click the refresh icon (🔄)
- You should see `certificate_system` database

---

## Part 2: Start the Backend Server

### Step 1: Open New Command Prompt
- Press `Windows Key + R`
- Type: `cmd`
- Press Enter

### Step 2: Navigate to Backend Folder
```bash
cd C:\path\to\your\project\backend
```

Example:
```bash
cd C:\Users\John\Desktop\certificate-system\backend
```

### Step 3: Start the Server
```bash
node index.js
```

### Step 4: Verify Success
You should see:
```
Server running on port 5000
MySQL Connected
```

**✅ Keep this window open!** The server needs to keep running.

---

## Part 3: Start the Frontend

### Step 1: Open Another New Command Prompt
- Press `Windows Key + R`
- Type: `cmd`
- Press Enter

### Step 2: Navigate to Frontend Folder
```bash
cd C:\path\to\your\project\frontend
```

Example:
```bash
cd C:\Users\John\Desktop\certificate-system\frontend
```

### Step 3: Start the Frontend
```bash
npm start
```

### Step 4: Wait for Browser
- Wait 10-30 seconds
- Your browser should automatically open
- You'll see the application at `http://localhost:3000`

**✅ Keep this window open too!**

---

## Part 4: Test the Application

### Step 1: You Should See
- A dashboard with "EDUCATIONAL CERTIFICATE" header
- Four role buttons in the top-right corner
- Welcome message
- Four action cards

### Step 2: Switch Roles
Click the buttons in the top-right:
- **Student** - Blue button
- **Admin** - Blue button
- **Organization** - Blue button
- **Ministry** - Blue button

### Step 3: Test Student Features
1. Make sure "Student" is selected
2. Click "View Certificates" button
3. You should see an alert showing certificates
4. Check the browser console (Press F12) to see data

### Step 4: Test Organization Verification
1. Click "Organization" button (top-right)
2. In the input field, type: `CERT12345`
3. Click "Verify Certificate"
4. You should see "Certificate is valid" message

---

## 🎉 You're Done!

You now have:
- ✅ Database set up with sample data
- ✅ Backend server running on port 5000
- ✅ Frontend running on port 3000
- ✅ All features working and connected

---

## 🔧 Common Issues and Solutions

### Issue 1: "mysql is not recognized"
**What it means:** Windows can't find MySQL

**Solution:**
1. Find where MySQL is installed (usually `C:\Program Files\MySQL\MySQL Server 8.0\bin`)
2. Use the full path:
```bash
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p < mysql2.sql
```

**OR** Use MySQL Workbench method instead (easier!)

---

### Issue 2: "Access denied"
**What it means:** Wrong password

**Solution:**
- The password in the code is `yibe25`
- If that doesn't work, use your actual MySQL password
- Update `backend/index.js` line 11 with your password

---

### Issue 3: "Can't connect to MySQL server"
**What it means:** MySQL is not running

**Solution:**
1. Press `Windows Key + R`
2. Type: `services.msc`
3. Press Enter
4. Find "MySQL80" or "MySQL"
5. Right-click → Start

---

### Issue 4: Backend shows "Database connection failed"
**What it means:** Backend can't connect to database

**Solution:**
1. Check MySQL is running (see Issue 3)
2. Check password in `backend/index.js` matches your MySQL password
3. Make sure database was created (use MySQL Workbench to check)

---

### Issue 5: Frontend shows blank page
**What it means:** Backend is not running or wrong port

**Solution:**
1. Make sure backend is running (you should see "Server running on port 5000")
2. Check browser console (F12) for errors
3. Make sure you're at `http://localhost:3000`

---

## 📞 Quick Help Commands

### Check if MySQL is running:
```bash
mysql -u root -p -e "SELECT 1"
```

### Check if database exists:
```bash
mysql -u root -p -e "SHOW DATABASES LIKE 'certificate_system'"
```

### Check if backend is running:
Open browser and go to: `http://localhost:5000`
Should see: "Server running and database connected"

### Check if frontend is running:
Open browser and go to: `http://localhost:3000`
Should see the dashboard

---

## 🎓 What Each Part Does

### Database (MySQL)
- Stores all the data (certificates, students, users, etc.)
- Like a filing cabinet for your application

### Backend (Node.js + Express)
- Handles requests from the frontend
- Talks to the database
- Runs on port 5000

### Frontend (React)
- What you see in the browser
- The user interface
- Runs on port 3000

---

## 📊 Test Data You Can Use

### Valid Certificate IDs:
- `CERT12345` - John Doe, Web Development
- `1508257` - John Doe, BSc in Information System
- `1507816` - John Doe, Cisco Networking

### Invalid Certificate ID (for testing):
- `INVALID123` - Should show "Certificate NOT valid"

### Student ID:
- `STU001` - John Doe

---

## ✅ Final Checklist

Before you start testing, make sure:
- [ ] MySQL service is running
- [ ] Database `certificate_system` exists
- [ ] Backend terminal shows "MySQL Connected"
- [ ] Frontend opened in browser
- [ ] You can see the dashboard
- [ ] Role switcher buttons work

---

## 🚀 Ready to Use!

Now you can:
1. Switch between different roles
2. Click any button to test features
3. See real data from the database
4. Test certificate verification
5. Submit correction requests
6. And much more!

Enjoy your Educational Certificate Verification System! 🎉
