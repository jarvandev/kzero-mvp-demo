# 🔐 Kzero MVP Demo

## Project Introduction

This is a zero-knowledge proof authentication demo project based on zkLogin technology. It demonstrates how to use Google OAuth2 for authentication, generate zero-knowledge proofs, and execute transactions on Polkadot/Substrate blockchain.

## 🚀 Key Features

- **Google OAuth2 Authentication** - Secure login using Google accounts
- **Zero-Knowledge Proof Generation** - Generate zkLogin proofs based on JWT tokens
- **zkAddress Generation** - Generate unique blockchain addresses from user identity
- **Fund Transfer Functionality** - Support large DOT transfers using BigInt and hexadecimal strings
- **Balance Queries** - Real-time blockchain balance queries with manual refresh support
- **zkLogin Transfers** - Execute blockchain transactions using zero-knowledge proofs

### Detailed Feature Workflow

1. **🎲 Generate Random Parameters** - Generate random parameters required for OAuth2
2. **🔑 OAuth2 Login** - Authenticate using Google account
3. **📋 Handle Callback Results** - Process OAuth2 callback and obtain ID Token
4. **🔐 Generate zkInput** - Generate zero-knowledge proof input based on JWT
5. **🔑 Generate zkAddress** - Generate blockchain address from identity information
6. **💰 Fund Transfer** - Transfer DOT to zkAddress (supports large amounts)
7. **🔒 Generate zkProof** - Generate zero-knowledge proof
8. **🚀 zkLogin Transfer** - Execute transfer using zero-knowledge proof

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Node.js, TypeScript, Express
- **Blockchain**: Polkadot/Substrate, @polkadot/api
- **Zero-Knowledge Proofs**: Circom, snarkjs, zkLogin
- **Authentication**: Google OAuth2, JWT

## System Requirements

- Node.js >= 18.0.0
- Yarn >= 1.22.0
- Circom >= 2.0.0
- Running Polkadot development node (optional)

## 📦 Installation & Setup

### 0. Install Dependencies

```bash
yarn install
```

### 1. Compile Circuits

```bash
circom src/circuits/zkLogin.circom --r1cs --wasm --sym --c
```

This command will generate the following files:
- `zkLogin.r1cs` - Circuit R1CS constraint system
- `zkLogin.sym` - Symbol file

### 2. Download Trusted Setup

```bash
curl -L https://github.com/sui-foundation/zklogin-ceremony-contributions/raw/main/zkLogin-main.zkey -o zkLogin.zkey
```

> **Note**: This is a large file (~600MB), download may take some time. This file contains the trusted setup parameters for the zkLogin circuit.

### 3. Start Web Server

```bash
npm run web
```

The server will start at `http://localhost:5173`.

## 🔧 Blockchain: start kzero node
1. Install

```bash
git clone https://github.com/kzero-xyz/kzero-template-node
cd kzero-template-node
cargo build --release
```

2. Start node
```bash
./target/release/node --dev -d=./db
```

3. Insert Offchain Keys
```bash
./target/release/node key generate 
```
It will show below:
```
Secret phrase:       yard bundle labor enjoy theory destroy strong maximum habit grit luggage second
  Network ID:        substrate
  Secret seed:       0xf736770cb691e3b4757a0eda7e28b5dafea42db24967c60425f547bf84b3e7a7
  Public key (hex):  0x38dc50939796ebdae89f9e4b61a9050ad5fe862bc88ea9d0ea18df2e05279f5f
  Account ID:        0x38dc50939796ebdae89f9e4b61a9050ad5fe862bc88ea9d0ea18df2e05279f5f
  Public key (SS58): 5DMFz8fvg3fyrivoUrVXRoMcyiWZihGE9UZhpHYoC5ms92UZ
  SS58 Address:      5DMFz8fvg3fyrivoUrVXRoMcyiWZihGE9UZhpHYoC5ms92UZ
```

Then we use this newly generated key for submitting offchain worker task:
```
key insert  -d=./db --chain=dev --suri="yard bundle labor enjoy theory destroy strong maximum habit grit luggage second" --key-type=zklo --scheme=sr25519
``` 

Then Open https://polkadot.js.org/apps/?rpc=ws%3A%2F%2F127.0.0.1%3A9944: 
construct an extrinsic to register this key onchain: 
Sudo::sudo_call(zklogin::update_keys)

