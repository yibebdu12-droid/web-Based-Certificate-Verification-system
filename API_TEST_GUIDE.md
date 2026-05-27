# API Testing Guide

## Quick Test Commands (using curl or Postman)

### 1. Test Server Connection
```bash
curl http://localhost:5000/
```
Expected: "Server running and database connected"

### 2. Student - Get Certificates
```bash
curl http://localhost:5000/api/student/certificates/STU001
```

### 3. Student - Download Certificate
```bash
curl http://localhost:5000/api/student/download/CERT12345
```

### 4. Student - Request Correction
```bash
curl -X POST http://localhost:5000/api/student/correction \
  -H "Content-Type: application/json" \
  -d "{\"certificateId\":\"CERT12345\",\"studentId\":\"STU001\",\"description\":\"Wrong name spelling\"}"
```

### 5. Student - Track Corrections
```bash
curl http://localhost:5000/api/student/correction/STU001
```

### 6. Admin - Register Student
```bash
curl -X POST http://localhost:5000/api/admin/register-student \
  -H "Content-Type: application/json" \
  -d "{\"studentName\":\"Jane Smith\",\"email\":\"jane@example.com\",\"institutionId\":\"INST001\"}"
```

### 7. Admin - Submit Certificate
```bash
curl -X POST http://localhost:5000/api/admin/submit-certificate \
  -H "Content-Type: application/json" \
  -d "{\"studentId\":\"STU001\",\"studentName\":\"John Doe\",\"course\":\"Data Science\",\"institutionId\":\"INST001\"}"
```

### 8. Admin - Get Corrections
```bash
curl http://localhost:5000/api/admin/corrections/INST001
```

### 9. Organization - Verify Certificate
```bash
curl http://localhost:5000/api/organization/verify/CERT12345
```

### 10. Organization - Verify QR Code
```bash
curl -X POST http://localhost:5000/api/organization/verify-qr \
  -H "Content-Type: application/json" \
  -d "{\"qrData\":\"CERT12345\"}"
```

### 11. Ministry - Get Pending Institutions
```bash
curl http://localhost:5000/api/ministry/institutions/pending
```

### 12. Ministry - Approve Institution
```bash
curl -X PUT http://localhost:5000/api/ministry/institutions/approve/INST002
```

### 13. Ministry - Get Activities
```bash
curl http://localhost:5000/api/ministry/activities
```

### 14. Ministry - Get Users
```bash
curl http://localhost:5000/api/ministry/users
```

### 15. Ministry - Revoke User
```bash
curl -X PUT http://localhost:5000/api/ministry/users/revoke/USER003
```

## Testing with Postman

1. Import these endpoints into Postman
2. Set base URL: `http://localhost:5000`
3. For POST/PUT requests, set Content-Type header to `application/json`
4. Use the JSON bodies provided above

## Browser Testing

1. Open http://localhost:3000
2. Use the role switcher buttons (top-right) to switch between:
   - Student
   - Admin
   - Organization
   - Ministry
3. Click any button to test functionality
4. Check browser console (F12) for detailed API responses
5. Check backend terminal for request logs

## Expected Responses

### Success Response Example:
```json
{
  "message": "Certificate created successfully",
  "certificateId": "uuid-here"
}
```

### Error Response Example:
```json
{
  "error": "Error message here"
}
```

### Verification Response (Valid):
```json
{
  "valid": true,
  "message": "Certificate is valid",
  "data": {
    "certificate_id": "CERT12345",
    "student_name": "John Doe",
    "course": "Web Development",
    "issue_date": "2026-03-06"
  }
}
```

### Verification Response (Invalid):
```json
{
  "valid": false,
  "message": "Certificate NOT valid"
}
```
