# Viewer Token System Documentation

## Overview
Secure token-based authentication system for the Classroom Viewer Electron app. Tokens are issued dynamically, hashed before storage, and validated on every API request.

## Database Schema

### Migration: `2024_12_25_000001_update_viewer_tokens_table_add_device_fields.php`

Adds:
- `classroom_code` (string, nullable) - Classroom identifier
- `device_id` (string, nullable) - Unique device identifier
- `last_used_at` (timestamp, nullable) - Last usage timestamp
- Updated `token` column to 255 chars (for bcrypt hashes)

## Model: `ViewerToken`

### Key Methods

- `generateToken(?string $classroomCode, ?string $deviceId, ?int $classroomId, ?\DateTime $expiresAt): self`
  - Generates a new token with hashed storage
  - Returns model with temporary `plain_token` property

- `verifyToken(string $plainToken): ?self`
  - Verifies plain token against hashed tokens
  - Updates `last_used_at` on successful verification
  - Returns token model or null

- `isValid(): bool` - Checks if token is active and not expired
- `isExpired(): bool` - Checks expiration status
- `markAsUsed(): void` - Updates `last_used_at`
- `scopeActive($query)` - Query scope for active tokens

## API Endpoints

### 1. Issue Token
**POST** `/api/viewer/tokens/issue`

**Request:**
```json
{
  "classroom_code": "G6A",
  "device_id": "WIN-ABC123"
}
```

**Response:**
```json
{
  "token": "<64-char-plain-token>",
  "expires_at": null
}
```

**Security:**
- Token is hashed before storage (bcrypt)
- Plain token returned ONLY ONCE
- Never logged in plain text

### 2. Protected Viewer Routes
All routes under `/api/viewer/*` (except `/tokens/issue`) require:
- `Authorization: Bearer <token>` header (preferred)
- OR `X-Viewer-Token: <token>` header (backward compatibility)

**Middleware:** `ViewerTokenGuard`
- Validates token on every request
- Updates `last_used_at`
- Attaches `viewer_token` and `viewer_classroom` to request

## Admin APIs

### List Tokens
**GET** `/api/admin/viewer-tokens`

**Query Parameters:**
- `classroom_code` - Filter by classroom
- `device_id` - Filter by device
- `is_active` - Filter by active status
- `per_page` - Pagination (default: 50)

### Deactivate Token
**PATCH** `/api/admin/viewer-tokens/{id}/deactivate`

Deactivates a token (sets `is_active = false`)

## Electron App Flow

### Startup Sequence

1. **Load Config** (`config.json`)
   - `apiBaseUrl`
   - `classroom_code` (optional)
   - `viewer_token` (optional - for offline fallback)

2. **Initialize API**
   - Load base URL from config
   - Check for existing token in config/localStorage
   - If no token: Request from `/api/viewer/tokens/issue`
   - Store token in memory and localStorage

3. **Use Token**
   - All API requests include `Authorization: Bearer <token>`
   - Token stored in memory (not persisted insecurely)

### Token Storage

- **Memory:** Cached in `cachedConfig` object
- **localStorage:** Fallback for offline scenarios
- **Never:** Stored in plain text files or config.json

### Device ID

- Generated on first run: `WIN-{timestamp}-{random}`
- Stored in localStorage: `viewer_device_id`
- Sent with token requests for tracking

## Security Features

1. **Token Hashing**
   - All tokens hashed with bcrypt before storage
   - Plain tokens never stored in database

2. **Token Validation**
   - Verified on every API request
   - Checks: exists, active, not expired
   - Updates `last_used_at` on use

3. **Token Rotation**
   - Admin can deactivate tokens
   - New tokens can be issued per device/classroom
   - Old tokens remain valid until deactivated

4. **Expiry Support**
   - Optional `expires_at` field
   - Tokens automatically invalidated after expiry

## Testing

### Test Cases

1. **Valid Token**
   - Issue token → Use in request → Should succeed

2. **Inactive Token**
   - Deactivate token → Use in request → Should fail (401)

3. **Expired Token**
   - Create token with past expiry → Use in request → Should fail (401)

4. **Missing Token**
   - Request without token → Should fail (401)

5. **Last Used Update**
   - Use token → Check `last_used_at` → Should be updated

6. **Multiple Devices**
   - Issue tokens for different devices → Both should work

## Migration Steps

1. Run migration:
   ```bash
   php artisan migrate
   ```

2. Update Electron app:
   - Ensure `config.json` has `classroom_code` (optional)
   - App will auto-request token on first run

3. Test token issuance:
   ```bash
   curl -X POST http://localhost:8000/api/viewer/tokens/issue \
     -H "Content-Type: application/json" \
     -d '{"classroom_code": "G6A", "device_id": "TEST-001"}'
   ```

4. Test protected endpoint:
   ```bash
   curl -X GET http://localhost:8000/api/viewer/subjects \
     -H "Authorization: Bearer <token>"
   ```

## Backward Compatibility

- Middleware supports both `Authorization: Bearer` and `X-Viewer-Token` headers
- Existing tokens (if any) continue to work
- Development mode allows access without tokens

## Notes

- Tokens are **NOT** JWT (simpler, more secure for this use case)
- Token length: 64 characters (random)
- Hash algorithm: bcrypt (Laravel default)
- No token refresh mechanism (issue new token when needed)

