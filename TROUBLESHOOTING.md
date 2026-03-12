# 🔧 Troubleshooting Guide

## Quick Diagnostic Checklist

Run through this checklist to identify your issue:

### ✅ MySQL Service
```bash
# Check if MySQL is running
services.msc
```
Look for "MySQL80" or "MySQL" - Status should be "Running"

### ✅ Database Exists
```bash
mysql -u root -p
```
Then:
```sql
SHOW DATABASES;
```
You should see `certificate_system` in the list

### ✅ Backend Running
Open browser: `http://localhost:5000`
Should see: "Server running and database connected"

### ✅ Frontend Running
Open browser: `http://localhost:3000`
Should see the dashboard interface

---

## Common Error Messages

### 1. "mysql is not recognized as an internal or external command"

**Cause:** MySQL is not in your system PATH

**Solutions:**

**Option A: Use Full Path**
```bash
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p < mysql2.sql
```

**Option B: Add MySQL to PATH**
1. Find MySQL bin folder (usually `C:\Program Files\MySQL\MySQL Server 8.0\bin`)
2. Copy the path
3. Press `Win + X` → System
4. Click "Advanced system settings"
5. Click "Environment Variables"
6. Under "System variables", find "Path"
7. Click "Edit" → "New"
8. Paste the MySQL bin path
9. Click OK on all windows
10. **Restart Command Prompt**

**Option C: Use MySQL Workbench (Easiest)**
- Open MySQL Workbench
- File → Open SQL Script → Select mysql2.sql
- Click Execute (⚡)

---

### 2. "ERROR 1045: Access denied for user 'root'@'localhost'"

**Cause:** Wrong password

**Solutions:**

**Check Password in Backend:**
1. Open `backend/index.js`
2. Look at line 11: `password: "yibe25"`
3. Use this password when running MySQL commands

**If You Don't Know Your Password:**
1. Try common defaults: (empty), `root`, `password`, `admin`
2. Or reset MySQL root password:
   - Stop MySQL service
   - Start MySQL with skip-grant-tables
   - Reset password
   - (Google "reset MySQL root password Windows" for detailed steps)

**Update Backend Password:**
If your MySQL password is different:
1. Open `backend/index.js`
2. Change line 11: `password: "your_actual_password"`
3. Save file
4. Restart backend server

---

### 3. "ERROR 2003: Can't connect to MySQL server on 'localhost'"

**Cause:** MySQL service is not running

**Solution:**

**Start MySQL Service:**
1. Press `Win + R`
2. Type: `services.msc`
3. Press Enter
4. Find "MySQL80" or "MySQL"
5. Right-click → Start

**Or use Command Prompt (as Administrator):**
```bash
net start MySQL80
```

**Verify MySQL is Running:**
```bash
mysql -u root -p -e "SELECT 1"
```

---

### 4. "ERROR 1007: Can't create database; database exists"

**Cause:** Database already exists

**Solution:**

**Option A: Drop and Recreate**
```bash
mysql -u root -p
```
Then:
```sql
DROP DATABASE certificate_system;
source mysql2.sql;
exit;
```

**Option B: Just Use It**
- Database is already set up!
- Skip to starting the backend server

---

### 5. Backend: "Database connection failed"

**Cause:** Backend can't connect to MySQL

**Check These:**

1. **MySQL is running**
   ```bash
   services.msc
   ```
   Find MySQL → Should be "Running"

2. **Password is correct**
   - Open `backend/index.js`
   - Line 11: `password: "yibe25"`
   - Must match your MySQL password

3. **Database exists**
   ```bash
   mysql -u root -p -e "USE certificate_system; SHOW TABLES;"
   ```
   Should show 6 tables

4. **Port 3306 is not blocked**
   ```bash
   netstat -an | findstr 3306
   ```
   Should show MySQL listening on port 3306

**Fix:**
1. Update password in `backend/index.js`
2. Restart backend server
3. Check terminal for "MySQL Connected"

---

### 6. Frontend: "Failed to fetch" or Network Error

**Cause:** Backend is not running or CORS issue

**Check:**

1. **Backend is running**
   - Look at backend terminal
   - Should see "Server running on port 5000"
   - If not, run: `cd backend && node index.js`

2. **Backend is accessible**
   - Open browser: `http://localhost:5000`
   - Should see: "Server running and database connected"

3. **Check browser console**
   - Press F12 in browser
   - Look at Console tab
   - Check for error messages

**Fix:**
1. Make sure backend is running
2. Check `backend/index.js` has `app.use(cors())`
3. Restart both backend and frontend

---

### 7. "Port 5000 is already in use"

**Cause:** Another application is using port 5000

**Solution:**

**Option A: Kill the Process**
```bash
# Find what's using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual number)
taskkill /PID <PID> /F
```

**Option B: Change Port**
1. Open `backend/index.js`
2. Change line 5: `const port = 5001;` (or any other port)
3. Open `frontend/src/Dashboard.js`
4. Change line 4: `const API_URL = 'http://localhost:5001/api';`
5. Restart both servers

---

### 8. "Port 3000 is already in use"

**Cause:** Another React app is running

**Solution:**

**Option A: Use Different Port**
- When prompted, press `Y` to run on different port
- Frontend will run on port 3001

**Option B: Kill the Process**
```bash
# Find what's using port 3000
netstat -ano | findstr :3000

# Kill the process
taskkill /PID <PID> /F
```

---

### 9. Frontend Shows Blank Page

**Possible Causes:**

**Check 1: JavaScript Errors**
- Press F12 in browser
- Look at Console tab
- Check for red error messages

**Check 2: Backend Not Running**
- Backend must be running first
- Check `http://localhost:5000`

**Check 3: Wrong URL**
- Make sure you're at `http://localhost:3000`
- Not `http://localhost:3000/dashboard`

**Fix:**
1. Check browser console for errors
2. Make sure backend is running
3. Clear browser cache (Ctrl + Shift + Delete)
4. Restart frontend: `npm start`

---

### 10. Buttons Don't Work / No Response

**Check:**

1. **Open Browser Console**
   - Press F12
   - Click Console tab
   - Click a button
   - Look for error messages

2. **Backend is Running**
   - Check backend terminal
   - Should see incoming requests when you click buttons

3. **Network Tab**
   - Press F12 → Network tab
   - Click a button
   - Look for failed requests (red)

**Common Issues:**
- Backend not running → Start backend
- Wrong API URL → Check `API_URL` in Dashboard.js
- CORS error → Make sure `app.use(cors())` is in backend

---

## Step-by-Step Debugging Process

### Step 1: Verify MySQL
```bash
mysql -u root -p
```
Enter password, should connect successfully

### Step 2: Verify Database
```sql
USE certificate_system;
SHOW TABLES;
SELECT COUNT(*) FROM certificates;
```
Should show 6 tables and 3 certificates

### Step 3: Verify Backend
```bash
cd backend
node index.js
```
Should see:
- "Server running on port 5000"
- "MySQL Connected"

### Step 4: Test Backend API
Open browser: `http://localhost:5000`
Should see: "Server running and database connected"

### Step 5: Verify Frontend
```bash
cd frontend
npm start
```
Browser should open automatically

### Step 6: Test Frontend
- Should see dashboard
- Role switcher buttons should work
- Click any button, check browser console (F12)

---

## Still Having Issues?

### Collect This Information:

1. **Error Message** (exact text)
2. **What you were doing** (which step)
3. **Backend terminal output**
4. **Browser console errors** (F12 → Console)
5. **MySQL version** (`mysql --version`)
6. **Node version** (`node --version`)

### Check These Files:

1. **backend/index.js** - Line 11 (password)
2. **frontend/src/Dashboard.js** - Line 4 (API_URL)
3. **mysql2.sql** - File exists and not empty

### Try Clean Restart:

1. Close all terminals
2. Stop MySQL service
3. Start MySQL service
4. Run database setup again
5. Start backend
6. Start frontend
7. Test again

---

## Quick Reference Commands

### Check MySQL Status
```bash
services.msc
```

### Connect to MySQL
```bash
mysql -u root -p
```

### Check Database
```sql
SHOW DATABASES;
USE certificate_system;
SHOW TABLES;
```

### Start Backend
```bash
cd backend
node index.js
```

### Start Frontend
```bash
cd frontend
npm start
```

### Check Ports in Use
```bash
netstat -ano | findstr :5000
netstat -ano | findstr :3000
```

### Kill Process
```bash
taskkill /PID <PID> /F
```

---

## Prevention Tips

1. **Always start MySQL first** before backend
2. **Always start backend first** before frontend
3. **Keep terminals open** while testing
4. **Check for errors** in all terminals
5. **Use browser console** (F12) to debug frontend issues
6. **One change at a time** when troubleshooting

---

## Success Indicators

You know everything is working when:

✅ MySQL service shows "Running" in services.msc
✅ Backend terminal shows "MySQL Connected"
✅ `http://localhost:5000` shows success message
✅ Frontend opens at `http://localhost:3000`
✅ Dashboard displays correctly
✅ Role switcher buttons work
✅ Clicking buttons shows alerts with data
✅ Browser console (F12) shows API responses
✅ Backend terminal shows incoming requests

---

## Emergency Reset

If nothing works, try this complete reset:

```bash
# 1. Stop everything
# Close all terminals
# Stop MySQL service

# 2. Start fresh
services.msc → Start MySQL

# 3. Recreate database
mysql -u root -p
DROP DATABASE IF EXISTS certificate_system;
exit;

mysql -u root -p < mysql2.sql

# 4. Start backend
cd backend
node index.js

# 5. Start frontend (new terminal)
cd frontend
npm start
```

This should get you back to a working state!
