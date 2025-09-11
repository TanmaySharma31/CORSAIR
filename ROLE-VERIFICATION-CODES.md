# CORSAIR Role Verification Codes

## 🔐 Secure Role Access Codes

### Official Role
**Code:** `OFFICIAL2025`
- Required for users signing up as "Official" 
- Grants access to official dashboard features
- Allows issuing emergency alerts

### Analyst Role  
**Code:** `ANALYST2025`
- Required for users signing up as "Analyst"
- Grants access to analyst dashboard features
- Allows reviewing and approving reports

### Citizen Role
**No verification code required**
- Default role for public users
- Can report incidents and view alerts
- Basic dashboard access

## 🛡️ Security Features

1. **Dynamic Code Verification**: Codes are validated at signup
2. **Role-Specific Access**: Each role has different permissions
3. **Error Handling**: Invalid codes prevent signup completion
4. **User Feedback**: Clear error messages for incorrect codes

## 📋 Implementation Details

- Verification code input appears only when Official or Analyst is selected
- Codes are case-sensitive
- Must be entered exactly as shown above
- Failed verification prevents account creation

## 🔄 Updating Codes

To update verification codes, modify the `VERIFICATION_CODES` object in:
`src/components/auth/sign-up-form.tsx`

```typescript
const VERIFICATION_CODES = {
  official: 'OFFICIAL2025',  // Update this code
  analyst: 'ANALYST2025'     // Update this code
};
```

## 📞 Support

Users requiring verification codes should contact:
- System administrators
- CORSAIR platform managers
- Authorized personnel with code distribution rights
