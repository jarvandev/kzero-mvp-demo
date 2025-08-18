# 🔐 Kzero Demo Project

This is a complete Google OAuth2 login demonstration application with three main functional blocks.

## 🚀 Features

### 1. 🎲 Generate Random Parameters
- Generate random numbers required for OAuth2
- Include parameters like randomness, usersalt, maxEpoch, nonce
- Generate Google OAuth2 authorization URL

### 2. 🔑 OAuth2 Login
- Automatically redirect browser to Google login page
- Handle OAuth2 callback flow
- Display login status in real-time

### 3. 📋 OAuth2 Callback Results
- Display ID Token after successful login
- Record login completion time

### 4. 🔐 Generate zkInput via JWT
- Manually generate zkInput using the obtained JWT token
- Use JWT, usersalt, maxEpoch, and randomness parameters
- Display generated zkInput in formatted JSON
- **Required before generating zkAddress**

### 5. 🔑 Generate zkAddress via JWT
- Manually generate zkAddress using the obtained JWT token and usersalt
- **Requires zkInput to be generated first**
- Display generated zkAddress

### 6. 🔒 Generate zkProof
- Generate zkProof (witness + proof + public signals) using the generated zkInput
- **Requires zkInput to be generated first**
- Display witness, proof, and public signals in formatted JSON

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Node.js, Express.js, TypeScript
- **OAuth**: Google OAuth2.0
- **Blockchain**: Sui SDK (for parameter generation)

## 📦 Install Dependencies

```bash
npm install
```

## 🚀 Start Project

### Start Web Server
```bash
npm run web
```
Server will start at http://localhost:5173

### Run in Development Mode
```bash
npm run dev
```

### Build Project
```bash
npm run build
```

## 🌐 Usage

1. **Access Application**: Open browser and visit http://localhost:5173

2. **Generate Random Parameters**: Click "Generate Random Parameters" button, system will generate random parameters required for OAuth2

3. **Start OAuth2 Login**: Click "Start OAuth2 Login" button, system will automatically open Google login page

4. **Complete Login**: After completing login on Google page, system will automatically handle callback and display JWT token

5. **Generate zkInput**: Click "Generate zkInput via JWT" button to generate zkInput using JWT and other parameters

6. **Generate zkAddress**: Click "Generate zkAddress via JWT" button to calculate zkAddress using JWT and usersalt (requires zkInput to be generated first)

7. **Generate zkProof**: Click "Generate zkProof" button to generate witness, proof, and public signals using zkInput (requires zkInput to be generated first)

## 📁 Project Structure

```
kzero-mvp-demo/
├── public/                 # Static files
│   ├── index.html         # Main page
│   └── app.js            # Frontend logic
├── src/                   # Source code
│   ├── web_server.ts     # Web server
│   ├── oauth_flow.ts     # OAuth flow handling
│   ├── 1.generate_ephemeral_key.ts
│   ├── 2.generate_nonce.ts
│   ├── 3. google_jwt_sign.ts
│   ├── 6.generate_user_zk_address.ts
│   └── 7.generate_zk_proof.ts
├── package.json           # Project configuration
├── tsconfig.json         # TypeScript configuration
└── README.md             # Project description
```

## 🔧 API Endpoints

### POST /api/generate-params
Generate OAuth2 random parameters

**Response Example:**
```json
{
  "randomness": "17524159790760858949351299125366",
  "usersalt": "98765432109876543210987654321098",
  "maxEpoch": "65",
  "nonce": "J2mmVgas78BjzzpDTTHW3RvPm8I",
  "authUrl": "https://accounts.google.com/o/oauth2/v2/auth?..."
}
```

### POST /api/start-oauth
Start OAuth2 flow

### GET /api/oauth-status
Get OAuth2 status

### POST /api/calculate-zk-address
Calculate zkAddress using JWT token and usersalt

**Request Body:**
```json
{
  "jwt_token": "eyJhbGciOiJSUzI1NiIs...",
  "user_salt": "98765432109876543210987654321098"
}
```

**Response:**
```json
{
  "success": true,
  "zkAddress": "0xf0e5962fe839bf83a425a829e182d5e913c9f04e290bac3b6bb18d2729406ca7"
}
```

### POST /api/generate-zkinput
Generate zkInput using JWT token and other parameters

**Request Body:**
```json
{
  "jwt_token": "eyJhbGciOiJSUzI1NiIs...",
  "user_salt": "98765432109876543210987654321098",
  "max_epoch": "65",
  "randomness": "17524159790760858949351299125366"
}
```

**Response:**
```json
{
  "success": true,
  "zkInput": { ... }
}
```

### POST /api/generate-zkproof
Generate zkProof (witness + proof + public signals) using zkInput

**Request Body:**
```json
{
  "zkInput": { ... }
}
```

**Response:**
```json
{
  "success": true,
  "witness": { ... },
  "proof": { ... },
  "publicSignals": [ ... ]
}
```

## 🔐 OAuth2 Configuration

Project uses the following OAuth2 configuration:
- **Client ID**: 560629365517-mt9j9arflcgi35i8hpoptr66qgo1lmfm.apps.googleusercontent.com
- **Redirect URI**: http://localhost:5173/
- **Scope**: openid
- **Response Type**: id_token

## 🚨 Important Notes

1. Ensure port 5173 is not occupied
2. Need valid Google OAuth2 Client ID
3. Local development environment requires HTTPS or localhost

## 🐛 Troubleshooting

### Server Start Failure
- Check if port is occupied
- Confirm all dependencies are installed

### OAuth2 Login Failure
- Check Client ID configuration
- Confirm Redirect URI is set correctly
- Check browser console error messages

## 📝 Development Notes

### Add New API Endpoints
Add new routes in `src/web_server.ts`

### Modify Frontend Styles
Edit CSS styles in `public/index.html`

### Update OAuth Logic
Modify OAuth handling logic in `src/oauth_flow.ts`

## 🤝 Contributing

Welcome to submit Issues and Pull Requests to improve this project!

## 📄 License

MIT License 