# Environment Variables Setup

## Required Environment Variables

Create a `.env.local` file in the root directory of your project with the following variables:

### Minimum Required (Client ID Only)

If you only have a Client ID (no Client Secret), use these variables:

```env
# Epic FHIR Base URL
# Example for Epic Sandbox: https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4
# Example for production: https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4
EPIC_FHIR_BASE_URL=https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4

# OAuth2 Client ID (Required)
EPIC_CLIENT_ID=your_client_id_here

# OAuth2 Scope (Optional - defaults to patient/*.read user/*.read)
EPIC_SCOPE=patient/*.read user/*.read
```

### With Client Secret (If Available)

If you have both Client ID and Client Secret:

```env
# Epic FHIR Base URL
EPIC_FHIR_BASE_URL=https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4

# OAuth2 Client ID (Required)
EPIC_CLIENT_ID=your_client_id_here

# OAuth2 Client Secret (Optional - only needed for confidential clients)
EPIC_CLIENT_SECRET=your_client_secret_here

# OAuth2 Scope (Optional)
EPIC_SCOPE=patient/*.read user/*.read
```

## Environment Variable Details

### EPIC_FHIR_BASE_URL (Required)
- **Description**: The base URL for your Epic FHIR server
- **Examples**:
  - Sandbox: `https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4`
  - Production: `https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4`
  - Custom: `https://your-epic-instance.com/interconnect-fhir-oauth/api/FHIR/R4`

### EPIC_CLIENT_ID (Required)
- **Description**: Your OAuth2 Client ID from Epic
- **How to get**: 
  - Epic FHIR Sandbox: Register at https://fhir.epic.com/
  - Production: Contact your Epic representative

### EPIC_CLIENT_SECRET (Optional)
- **Description**: Your OAuth2 Client Secret (only needed for confidential clients)
- **Note**: If you only have a Client ID, leave this empty or omit it
- **Public clients**: Don't require a client secret
- **Confidential clients**: Require a client secret

### EPIC_TOKEN_URL (Optional)
- **Description**: Explicit OAuth2 token endpoint URL
- **When to use**: If the automatic token URL construction doesn't work for your Epic instance
- **Example**: `https://fhir.epic.com/interconnect-fhir-oauth/oauth2/token`
- **Note**: If not provided, the system will automatically construct the token URL from `EPIC_FHIR_BASE_URL`

### EPIC_PRIVATE_KEY (Optional - Required for JWT Auth)
- **Description**: RSA private key for JWT-based authentication (Epic Backend Services)
- **When to use**: When you only have a Client ID and need to use JWT-based authentication
- **Format**: Can be:
  - File path: `./private_key.pem`
  - Key content: Full PEM key with `-----BEGIN RSA PRIVATE KEY-----`
  - Base64 encoded: Base64 string of the key
- **How to generate**: See `JWT_AUTH_SETUP.md` for instructions
- **Note**: This is the preferred method for Epic Backend Services when you don't have a client secret

### EPIC_AUTH_METHOD (Optional)
- **Description**: Preferred authentication method
- **Options**: 
  - `jwt` - Use JWT-based authentication (requires EPIC_PRIVATE_KEY)
  - `basic` - Use Basic Auth (requires EPIC_CLIENT_SECRET)
  - `form` - Use form data authentication
  - `auto` - Try methods automatically (default)
- **Default**: `auto`

### EPIC_SCOPE (Optional)
- **Description**: OAuth2 scopes for accessing FHIR resources
- **Default**: `patient/*.read user/*.read`
- **Common scopes**:
  - `patient/*.read` - Read patient data
  - `user/*.read` - Read user data
  - `system/*.read` - System-level read access
  - `patient/*.write` - Write patient data (if needed)

## Example .env.local File

### Basic Configuration (Auto Token URL)
```env
# Epic FHIR Configuration
EPIC_FHIR_BASE_URL=https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4
EPIC_CLIENT_ID=abc123xyz789
# EPIC_CLIENT_SECRET=  # Leave empty if you don't have one
EPIC_SCOPE=patient/*.read user/*.read
```

### With Explicit Token URL (If Auto-Detection Fails)
```env
# Epic FHIR Configuration
EPIC_FHIR_BASE_URL=https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4
EPIC_CLIENT_ID=abc123xyz789
EPIC_TOKEN_URL=https://fhir.epic.com/interconnect-fhir-oauth/oauth2/token
# EPIC_CLIENT_SECRET=  # Leave empty if you don't have one
EPIC_SCOPE=patient/*.read user/*.read
```

**Important**: The token endpoint URL is automatically constructed from your `EPIC_FHIR_BASE_URL`. 
- If your base URL is: `https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4`
- The token URL will be: `https://fhir.epic.com/interconnect-fhir-oauth/oauth2/token`

If you get a 404 error, you can explicitly set `EPIC_TOKEN_URL` to the correct token endpoint.

## Getting Epic FHIR Credentials

### For Testing (Epic FHIR Sandbox)

1. Visit: https://fhir.epic.com/
2. Click "Get Started" or "Register"
3. Create a sandbox account
4. Create an OAuth2 application
5. Copy your Client ID
6. If provided, copy your Client Secret

### For Production

1. Contact your Epic representative
2. Complete Epic FHIR onboarding process
3. Obtain production credentials
4. Get your Client ID and (if applicable) Client Secret

## Troubleshooting

### Error: "Epic FHIR configuration is missing"
- **Solution**: Make sure `EPIC_FHIR_BASE_URL` and `EPIC_CLIENT_ID` are set in `.env.local`

### Error: "Failed to authenticate with Epic FHIR: 401" or "invalid_client"
- **Possible causes**:
  - Invalid Client ID - double-check your `EPIC_CLIENT_ID`
  - Invalid Client Secret - if your client requires a secret, verify `EPIC_CLIENT_SECRET` is correct
  - Client Secret required but missing - some Epic instances require a client secret even for "public" clients
  - Wrong base URL - the client ID might not be registered for this endpoint
  - Client ID not authorized for the base URL
- **Solutions**:
  1. Verify your Client ID is correct (no extra spaces, correct format)
  2. If you have a Client Secret, make sure it's set in `EPIC_CLIENT_SECRET`
  3. Contact your Epic administrator to verify:
     - The client is registered and active
     - The client is authorized for the endpoint you're using
     - The client type (public vs confidential) matches your configuration
  4. Check the server logs - the authentication service will try both Basic Auth and Form Data methods

### Error: "Failed to authenticate with Epic FHIR: 400"
- **Possible causes**:
  - Invalid grant type
  - Missing required parameters
  - Invalid scope

### Error: "Failed to authenticate with Epic FHIR: 404"
- **Possible causes**:
  - Incorrect `EPIC_FHIR_BASE_URL` format
  - Token endpoint URL construction failed
  - **Solution**: Try setting `EPIC_TOKEN_URL` explicitly to your token endpoint
  - Example: `EPIC_TOKEN_URL=https://fhir.epic.com/interconnect-fhir-oauth/oauth2/token`

## Authentication Methods

The authentication service supports multiple methods and tries them automatically:

1. **JWT-Based Authentication** (Epic Backend Services - Preferred):
   - Uses RSA private key to sign a JWT
   - JWT contains: `iss`, `sub`, `aud`, `jti`, `exp` claims
   - Signed with RS384 algorithm
   - Exchanged for access token using `client_assertion_type: jwt-bearer`
   - **Required**: `EPIC_PRIVATE_KEY` (RSA private key)
   - **When to use**: When you only have a Client ID (no client secret)
   - See `JWT_AUTH_SETUP.md` for detailed setup instructions

2. **Basic Authentication**:
   - Sends `client_id:client_secret` as Base64 in the `Authorization: Basic` header
   - **Required**: `EPIC_CLIENT_SECRET`

3. **Form Data** (fallback):
   - Sends `client_id` and `client_secret` in the request body
   - Used for public clients or when other methods don't work

The service will automatically try JWT first (if private key is available), then Basic Auth, then Form Data.

## Notes

- The `.env.local` file is automatically ignored by git (should be in `.gitignore`)
- Never commit your `.env.local` file to version control
- Restart your Next.js dev server after changing environment variables
- The authentication service supports both public clients (no secret) and confidential clients (with secret)
- Check your server console logs to see which authentication method is being used
- If you get "invalid_client" error, verify your Client ID and Secret are correct and that the client is registered with Epic

