# 🗄️ Database Setup Guide for Windows

## Prerequisites
- MySQL Server installed on your computer
- MySQL root password (default in code: yibe25)

## Method 1: Using the Batch Script (Easiest) ⭐

### Step 1: Double-click the file
```
setup-database.bat
```

### Step 2: Enter your MySQL password when prompted
- Default password in backend code: `yibe25`
- Press Enter after typing password

### Step 3: Verify success
You should see: "SUCCESS! Database setup complete!"

---

## Method 2: Using Command Prompt

### Step 1: Open Command Prompt
- Press `Win + R`
- Type `cmd`
- Press Enter

### Step 2: Navigate to your project folder
```bash
cd path\to\your\project
```
Example:
```bash
cd C:\Users\YourName\Desktop\certificate-project
```

### Step 3: Run the MySQL command
```bash
mysql -u root -p < mysql2.sql
```

### Step 4: Enter password
- Type your MySQL root password
- Press Enter

---

## Method 3: Using MySQL Workbench (Visual)

### Step 1: Open MySQL Workbench
- Launch MySQL Workbench application

### Step 2: Connect to your server
- Click on your local MySQL connection
- Enter password if prompted

### Step 3: Open the SQL file
- Go to `File` → `Open SQL Script`
- Navigate to your project folder
- Select `mysql2.sql`
- Click Open

### Step 4: Execute the script
- Click the lightning bolt icon (⚡) or press `Ctrl + Shift + Enter`
- Wait for execution to complete

### Step 5: Verify
- In the left sidebar, click "Schemas"
- You should see `certificate_system` database
- Expand it to see 6 tables

---

## Method 4: Using MySQL Command Line Client

### Step 1: Open MySQL Command Line Client
- Search for "MySQL Command Line Client" in Windows Start Menu
- Click to open

### Step 2: Enter password
- Type your root password
- Press Enter

### Step 3: Run the SQL file
```sql
source C:/path/to/your/project/mysql2.sql
```
Example:
```sql
source C:/Users/YourName/Desktop/certificate-project/mysql2.sql
```

**Note:** Use forward slashes (/) not backslashes (\) in the path

---

## Troubleshooting

### ❌ "mysql is not recognized as an internal or external command"

**Solution 1: Add MySQL to PATH**
1. Find your MySQL installation folder (usually `C:\Program Files\MySQL\MySQL Server 8.0\bin`)
2. Copy the path
3. Press `Win + X` → System → Advanced system settings
4. Click "Environment Variables"
5. Under "System variables", find "Path"
6. Click "Edit" → "New"
7. Paste the MySQL bin path
8. Click OK on all windows
9. Restart Command Prompt

**Solution 2: Use full path**
```bash
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p < mysql2.sql
```

### ❌ "Access denied for user 'root'@'localhost'"

**Solution:**
- Your password is incorrect
- Try default password: `yibe25`
- Or reset your MySQL root password

### ❌ "Can't connect to MySQL server"

**Solution:**
1. Check if MySQL service is running:
   - Press `Win + R`
   - Type `services.msc`
   - Find "MySQL" or "MySQL80"
   - Right-click → Start (if not running)

2. Or start from Command Prompt (as Administrator):
```bash
net start MySQL80
```

### ❌ "ERROR 1007: Can't create database 'certificate_system'; database exists"

**Solution:** Database already exists. You can either:

**Option A: Drop and recreate**
```bash
mysql -u root -p
```
Then:
```sql
DROP DATABASE certificate_system;
source mysql2.sql
exit;
```

**Option B: Use existing database**
- Your database is already set up!
- Just start the backend server

---

## Verify Database Setup

### Method 1: Command Line
```bash
mysql -u root -p
```
Then:
```sql
USE certificate_system;
SHOW TABLES;
SELECT * FROM certificates;
exit;
```

### Method 2: MySQL Workbench
1. Open MySQL Workbench
2. Connect to server
3. Click "Schemas" in left sidebar
4. Expand "certificate_system"
5. You should see 6 tables:
   - certificates
   - students
   - correction_requests
   - institutions
   - users
   - verification_logs

---

## Expected Output

After successful setup, you should see:
```
Database changed
Query OK, 0 rows affected
Query OK, 0 rows affected
Query OK, 0 rows affected
Query OK, 0 rows affected
Query OK, 0 rows affected
Query OK, 0 rows affected
Query OK, 3 rows affected
Query OK, 1 row affected
Query OK, 3 rows affected
Query OK, 3 rows affected
```

---

## What Gets Created

### Database: `certificate_system`

### Tables (6):
1. **certificates** - Stores certificate records
2. **students** - Student information
3. **correction_requests** - Correction tracking
4. **institutions** - Educational institutions
5. **users** - System users
6. **verification_logs** - Activity logs

### Sample Data:
- 3 certificates for John Doe
- 1 student (STU001)
- 3 institutions (1 approved, 2 pending)
- 3 users (admin, ministry, organization)

---

## Next Steps

After database setup is complete:

1. **Update backend password if needed:**
   - Open `backend/index.js`
   - Find line: `password: "yibe25"`
   - Change to your MySQL password

2. **Start the backend:**
   ```bash
   cd backend
   node index.js
   ```

3. **Start the frontend:**
   ```bash
   cd frontend
   npm start
   ```

4. **Test the application:**
   - Open http://localhost:3000
   - Use role switcher to test features

---

## Quick Reference

### Test Data Available:
- **Student ID:** STU001
- **Certificate IDs:** CERT12345, 1508257, 1507816
- **Institution ID:** INST001
- **User IDs:** USER001, USER002, USER003

### MySQL Default Credentials:
- **Username:** root
- **Password:** yibe25 (as set in backend/index.js)

---

## Need Help?

If you're still having issues:
1. Check if MySQL is installed: Open "MySQL Workbench" or search for "MySQL" in Start Menu
2. Check if MySQL service is running: `services.msc` → Find MySQL
3. Try MySQL Workbench method (Method 3) - it's more visual
4. Check the error message carefully - it usually tells you what's wrong

---

## ✅ Success Checklist

- [ ] MySQL Server is installed
- [ ] MySQL service is running
- [ ] Database `certificate_system` created
- [ ] 6 tables created
- [ ] Sample data inserted
- [ ] Backend can connect to database
- [ ] Ready to start servers!
