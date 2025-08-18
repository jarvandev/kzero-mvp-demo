import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { generate_nonce, generate_randomness, generate_max_epoch } from './2.generate_nonce.js';
import { generate_ephemeral_key } from './1.generate_ephemeral_key.js';
import { send_to_google } from './3. google_jwt_sign.js';
import { generateWitness } from './8.witnessGenerate.js';
import { generateProof } from './9.proofAndPublicGenerate.js';
import { PolkadotClient } from './10.polkadot.js';
import { ApiPromise } from '@polkadot/api';
import { SubmittableExtrinsic } from '@polkadot/api/types';
import { createPair } from '@polkadot/keyring';
// 导入新的类型定义和辅助函数
import { 
  ZkloginSupportZkMaterial,
  PrimitiveZkloginZkInputZkLoginInputs,
  PrimitiveZkloginZkInputZkLoginProof,
  PrimitiveZkloginZkInputClaim,
  ZkloginSupportJwkJwkProvider,
  PrimitiveZkloginJwkProvider,
  PrimitiveZkloginZkMaterialV1,
  PrimitiveZkloginVersionedZkMaterial,
  U256,
  EphPubKey,
  Moment,
  BigNumber
} from './types.js';

import type { Bytes } from '@polkadot/types-codec';

import {
  createZkMaterial,
  extractKidFromJwt,
  validateZkMaterial,
  uint8ArrayToHex
} from './utils/zklogin-helpers.js';
import { ISubmittableResult } from '@polkadot/types/types';
import { hexToU8a, numberToHex } from '@polkadot/util';
import {
  ed25519PairFromSeed as ed25519FromSeed,
  ethereumEncode,
} from '@polkadot/util-crypto';
import { parseUnits } from "viem";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Type definitions
interface SerializedAccount {
  address: string;
  jwt: string;
  proof: any;
  input?: any; // 添加可选的 input 属性
  suiFields?: any; // 添加可选的 suiFields 属性
  ephPrivateKey: string;
  epoch: number;
}

const app = express();
const PORT = 5173;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Store OAuth state
let oauthState: {
  isActive: boolean;
  idToken?: string;
  callbackUrl?: string;
  completed: boolean;
} = {
  isActive: false,
  completed: false
};

// Store random private key (static storage)
let storedPrivateKey: Uint8Array | null = null;

// Generate and store random private key
function generateAndStorePrivateKey(): Uint8Array {
  if (!storedPrivateKey) {
    storedPrivateKey = new Uint8Array(32);
    crypto.getRandomValues(storedPrivateKey);
    console.log('🔑 Generated new random private key');
  }
  return storedPrivateKey;
}

// Prepare call for zkLogin transaction
export const prepareCall = async (
  api: ApiPromise,
  account: SerializedAccount,
  call: SubmittableExtrinsic<"promise", ISubmittableResult> | "string"
) => {
  if (typeof call === "string") {
    const _call = api.createType("Call", call);
    if (api.tx && _call.section && _call.method && api.tx[_call.section] && api.tx[_call.section]?.[_call.method] && _call.args && Array.isArray(_call.args)) {
      const method = api.tx[_call.section]?.[_call.method];
      if (method && typeof method === 'function' && _call.args) {
        call = method(..._call.args);
      }
    }
  }
  
  // 从 JWT 中提取 kid
  const kid = extractKidFromJwt(account.jwt);
  console.log("🔍 Debug: Extracted kid:", kid);
  
        // 使用 suiFields 中的正确值
        const suiFields = account.suiFields;
        if (!suiFields) {
          throw new Error("suiFields not found in account");
        }
        
        // 定义 ZkProof 接口
        interface ZkProof {
          pi_a: string[];
          pi_b: string[][];
          pi_c: string[];
        }
        
        // 使用新的辅助函数转换 proof
                 function convertProofToProofPoints(proof: ZkProof): PrimitiveZkloginZkInputZkLoginProof {
          console.log("🔍 Debug: Converting Groth16 proof values:");
          console.log("  - pi_a:", proof.pi_a);
          console.log("  - pi_b:", proof.pi_b);
          console.log("  - pi_c:", proof.pi_c);
          
          const proof_data = {a: proof.pi_a, b: proof.pi_b, c: proof.pi_c};
          const proof_convert = api.createType('PrimitiveZkloginZkInputZkLoginProof', proof_data);
          console.log("proof_convert to human is ", proof_convert.toHuman())
          return proof_convert;
          // // 使用辅助函数转换
          // const { convertProofToProofPoints: convertProof } = await import('./utils/zklogin-helpers.js');
          // return convertProof(api, proof);
        }
        

        
        // 调试：查看 account.proof 的实际内容
        console.log("🔍 Debug: account.proof content:", account.proof);
        console.log("🔍 Debug: account.proof type:", typeof account.proof);
        console.log("🔍 Debug: account.proof keys:", account.proof ? Object.keys(account.proof) : 'undefined');
        
        // 使用
        
         
         // 将 proof 数据转换为正确的 Substrate 类型格式
         // 将 proof 数据转换为正确的 Substrate 类型格式
         // 参考示例代码，使用 U8aFixed 和正确的类型转换
         console.log("=== DEBUG: Creating proofData ===");
         console.log("Original pi_a:", account.proof.pi_a);
         console.log("Original pi_b:", account.proof.pi_b);
         console.log("Original pi_c:", account.proof.pi_c);
         
         // 参考示例代码，使用正确的方法创建 Bytes 类型
         const convertToBytes = (value: string | number) => {
           // 对于数值，先创建对应的类型，然后转换为字节数组
           const u256Value = api.createType('U256', value);
           const u8a = u256Value.toU8a();
           const bytesArray = Array.from(u8a);
           
           console.log(`Converting ${value}:`);
           console.log(`  - U256: ${u256Value}`);
           console.log(`  - U8a length: ${u8a.length}`);
           console.log(`  - Bytes array: [${bytesArray.join(', ')}]`);
           
           // 使用 Array.from(u8a) 创建 Bytes 类型，就像示例中的 transfer_arg_value
           return api.createType('Bytes', bytesArray);
         };
         
         let proofData = {
           a: api.createType('Vec<Bytes>', account.proof.pi_a.map(convertToBytes)),
           b: api.createType('Vec<Vec<Bytes>>', account.proof.pi_b.map((subArr: (string | number)[]) => subArr.map(convertToBytes))),
           c: api.createType('Vec<Bytes>', account.proof.pi_c.map(convertToBytes))
         };
         
         console.log("=== DEBUG: proofData created ===");
         console.log("proofData.a:", proofData.a);
         console.log("proofData.b:", proofData.b);
         console.log("proofData.c:", proofData.c);
         console.log("conver proof data::", proofData)

        // console.log("🔍 Debug: proofPoints structure:", proofPoints);
        
        // 使用新的辅助函数创建 ZkLoginInputs
        // const { createZkLoginInputs } = await import('./utils/zklogin-helpers.js');
        // const inputs: PrimitiveZkloginZkInputZkLoginInputs = createZkLoginInputs(
        //   api,
        //   proofData,
        //   suiFields.issBase64Details.value,
        //   suiFields.issBase64Details.indexMod4,
        //   suiFields.headerBase64
        // );
        // let inputsData = api.createType('PrimitiveZkloginZkInputZkLoginInputs', inputs);
        // console.log("inputsData is tohuman ", inputsData.toHuman())
        


  const signingKeypair = createPair(
    { toSS58: (publicKey: Uint8Array) => ethereumEncode(publicKey), type: "ed25519" },
    ed25519FromSeed(hexToU8a(account.ephPrivateKey))
  );

  // 使用新的辅助函数创建 zkMaterial
  console.log("🔄 Creating zkMaterial using new helper function...");
  
  const zkMaterial = createZkMaterial(
    api,
    'Google',
    kid,
    proofData,
    suiFields.issBase64Details.value,
    suiFields.issBase64Details.indexMod4,
    suiFields.headerBase64,
    account.epoch,
    signingKeypair.publicKey
  );
  
  console.log("✅ Successfully created zkMaterial:", zkMaterial);

  // 检查 system 模块是否可用
  if (!api.query.system) {
    throw new Error("System module not available");
  }
  
  // 检查 account 方法是否可用
  if (!api.query.system.account) {
    throw new Error("System account query not available");
  }
  
  const accountInfo = await api.query.system.account(account.address);
  if (!accountInfo) {
    throw new Error("Failed to get account info");
  }
  const { nonce }: any = accountInfo;
  
  // Ensure call is a SubmittableExtrinsic before calling sign
  if (typeof call === "string") {
    throw new Error("Call must be a SubmittableExtrinsic");
  }
  
  // Type guard to ensure call is a SubmittableExtrinsic
  if (!call || typeof call.sign !== 'function') {
    throw new Error("Call must be a valid SubmittableExtrinsic");
  }
  
  console.log("nonce is ", nonce)
  const uxt = call.sign(signingKeypair, {
    blockHash: api.genesisHash,
    genesisHash: api.genesisHash,
    nonce: nonce,
    runtimeVersion: api.runtimeVersion,
  });

  return {
    uxt: uxt.toU8a(),
    zkMaterial,
    address: account.address,
    inputData: proofData
  };
};

// API route: Generate random parameters
app.post('/api/generate-params', async (req, res) => {
  try {
    console.log('🔄 Generating random parameters...');
    
    // Use stored random private key
    const privateKey = generateAndStorePrivateKey();
    
    const ephemeralKeypair = generate_ephemeral_key(privateKey);
    
    // Use generate_randomness() method for both randomness and usersalt
    const randomness = generate_randomness();
    const usersalt = generate_randomness(); // Generate usersalt using same method
    
    // Generate maxEpoch as current timestamp + 999999
    const maxEpoch = (Math.floor(Date.now() * 1000) + 999999).toString();
    
    const nonce = generate_nonce(ephemeralKeypair, randomness, maxEpoch);
    const authUrl = send_to_google(nonce);
    
    // Convert privateKey to hex string for easier handling
    const privateKeyHex = Array.from(privateKey, byte => byte.toString(16).padStart(2, '0')).join('');
    
    const params = {
      randomness,
      usersalt,
      maxEpoch,
      nonce,
      authUrl,
      privateKey: privateKeyHex
    };
    
    console.log('✅ Random parameters generated successfully:', params);
    let keypair = generate_ephemeral_key(privateKey);
    let pubkey = keypair.getPublicKey();
    console.log('🔐 pubkey:', pubkey);

    res.json(params);
    
  } catch (error) {
    console.error('❌ Failed to generate random parameters:', error);
    res.status(500).json({ error: 'Failed to generate random parameters', details: String(error) });
  }
});

// Fast random number generation (avoid calling slow zklogin functions)
function generateFastRandomness(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

// API route: Start OAuth server
app.post('/api/start-oauth', (req, res) => {
  try {
    console.log('🚀 Starting OAuth flow...');
    
    // Reset OAuth state
    oauthState = {
      isActive: true,
      completed: false
    };
    
    res.json({ success: true, message: 'OAuth flow started' });
    
  } catch (error) {
    console.error('❌ Failed to start OAuth:', error);
    res.status(500).json({ error: 'Failed to start OAuth', details: String(error) });
  }
});

// API route: Check OAuth status
app.get('/api/oauth-status', (req, res) => {
  res.json({
    isActive: oauthState.isActive,
    completed: oauthState.completed,
    idToken: oauthState.idToken,
    callbackUrl: oauthState.callbackUrl
  });
});

// API route: Generate zkinput
app.post('/api/generate-zkinput', async (req, res) => {
  try {
    const { jwt_token, user_salt, max_epoch, randomness } = req.body;
    
    if (!jwt_token || !user_salt || !max_epoch || !randomness) {
      return res.status(400).json({ 
        error: 'Missing required parameters', 
        details: 'jwt_token, user_salt, max_epoch, and randomness are required' 
      });
    }
    
    console.log('🔄 Generating zkinput...');
    console.log('JWT Token:', jwt_token);
    console.log('User Salt:', user_salt);
    console.log('Max Epoch:', max_epoch);
    console.log('Randomness:', randomness);
    
    // Import required functions
    const { generate_ephemeral_key } = await import('./1.generate_ephemeral_key.js');
    const { generate_zk_input } = await import('./7.generate_zk_proof.js');
    
    // Generate ephemeral keypair using the stored private key
    const privateKey = generateAndStorePrivateKey();
    const ephemeralKeypair = generate_ephemeral_key(privateKey);
    
    // Generate zkinput
    const {zkInput, zkAddress, suiFields} = await generate_zk_input(
      ephemeralKeypair,
      jwt_token,
      user_salt,
      max_epoch,
      randomness
    );
    console.log("zkInput heere!!", zkInput)
    
    console.log('✅ zkinput generated successfully');
    
    res.json({ 
      success: true, 
      zkInput: zkInput,
      zkAddress: zkAddress,
      suiFields: suiFields
    });
    
  } catch (error) {
    console.error('❌ Failed to generate zkinput:', error);
    res.status(500).json({ 
      error: 'Failed to generate zkinput', 
      details: String(error) 
    });
  }
});

// // API route: Calculate zkAddress
// app.post('/api/calculate-zk-address', async (req, res) => {
//   try {
//     const { zk_input } = req.body;
    
//     if (!zk_input) {
//       return res.status(400).json({ 
//         error: 'Missing required parameters', 
//         details: 'zk_input is required' 
//       });
//     }
    
//     console.log('🔄 Calculating zkAddress from zk_input...');
//     console.log('zk_input:', zk_input);
    
//     // Import required functions
//     const { encodeAddress } = await import('@polkadot/keyring');
//     const { bnToHex } = await import('@polkadot/util');
    
//     // Calculate addressSeed from zk_input components
//     // We need to reconstruct the addressSeed using the same logic as in convert.ts
//     const { getPoseidonHash } = await import('./utils/convert.js');
    
//     // Extract the necessary fields from zk_input
//     const { aud_colon_index, aud_index_b64, aud_length_b64, aud_value_index, aud_value_length, 
//             ext_aud, ext_aud_length, ext_kc, ext_kc_length, ext_nonce, ext_nonce_length,
//             ext_ev, ext_ev_length, kc_colon_index, kc_index_b64, kc_length_b64,
//             kc_name_length, kc_value_index, kc_value_length, salt } = zk_input;
    
//     // Validate required fields
//     console.log('🔍 Debug: Extracted fields:', {
//       ext_kc: ext_kc,
//       ext_aud: ext_aud,
//       kc_value_length: kc_value_length,
//       aud_value_length: aud_value_length,
//       salt: salt
//     });
    
//     if (!ext_kc || !ext_aud || !kc_value_length || !aud_value_length || !salt) {
//       return res.status(400).json({ 
//         error: 'Missing required fields in zk_input', 
//         details: `Required fields: ext_kc=${!!ext_kc}, ext_aud=${!!ext_aud}, kc_value_length=${!!kc_value_length}, aud_value_length=${!!aud_value_length}, salt=${!!salt}` 
//       });
//     }
    
//     // Debug array structures
//     console.log('🔍 Debug: ext_kc array length:', ext_kc.length);
//     console.log('🔍 Debug: ext_aud array length:', ext_aud.length);
//     console.log('🔍 Debug: kc_value_length (string):', kc_value_length);
//     console.log('🔍 Debug: aud_value_length (string):', aud_value_length);
    
//     // Calculate the hash values needed for addressSeed
//     // Convert strings to numbers for poseidon hash
//     const kcNameF = getPoseidonHash({ fields: ["115", "117", "98"] }); // ASCII values for "sub"
//     console.log('🔍 Debug: kcNameF calculated:', kcNameF.toString());
    
//     // Handle ext_kc array properly - convert to string and slice
//     const kcValueString = ext_kc.slice(0, parseInt(kc_value_length)).join('');
//     console.log('🔍 Debug: kcValueString:', kcValueString);
//     const kcValueF = getPoseidonHash({ fields: ext_kc.slice(0, parseInt(kc_value_length)) });
//     console.log('🔍 Debug: kcValueF calculated:', kcValueF.toString());
    
//     // Handle ext_aud array properly - convert to string and slice
//     const audValueString = ext_aud.slice(0, parseInt(aud_value_length)).join('');
//     console.log('🔍 Debug: audValueString:', audValueString);
//     const audValueF = getPoseidonHash({ fields: ext_aud.slice(0, parseInt(aud_value_length)) });
//     console.log('🔍 Debug: audValueF calculated:', audValueF.toString());
    
//     // Calculate hashed salt
//     const hashedSalt = getPoseidonHash({ fields: [salt] });
//     console.log('🔍 Debug: hashedSalt calculated:', hashedSalt.toString());
    
//     // Calculate addressSeed using the same formula as in convert.ts
//     const addressSeed = getPoseidonHash({ 
//       fields: [kcNameF.toString(), kcValueF.toString(), audValueF.toString(), hashedSalt.toString()] 
//     });
    
//     console.log('✅ addressSeed calculated:', addressSeed.toString());
    
//     // Generate zkAddress from addressSeed
//     const address = encodeAddress(bnToHex(addressSeed));
//     const zkAddress = address;
    
//     console.log('✅ zkAddress calculated successfully:', zkAddress);
    
//     res.json({ 
//       success: true, 
//       zkAddress: zkAddress 
//     });
    
//   } catch (error) {
//     console.error('❌ Failed to calculate zkAddress:', error);
//     res.status(500).json({ 
//       error: 'Failed to calculate zkAddress', 
//       details: String(error) 
//     });
//   }
// });

// API route: Generate zkProof (witness + proof)
app.post('/api/generate-zkproof', async (req, res) => {
    try {
        const { zkInput } = req.body;
        
        if (!zkInput) {
            return res.status(400).json({ error: 'zkInput is required' });
        }

        console.log('🔄 Starting zkProof generation...');
        console.log('📊 zkInput received:', zkInput);

        // Step 1: Generate witness
        console.log('🔄 Step 1: Generating witness...');
        const witness = await generateWitness(zkInput);
        console.log('✅ Witness generated successfully');

        // Step 2: Generate proof and public signals
        console.log('🔄 Step 2: Generating proof and public signals...');
        const { proof, publicSignals } = await generateProof(witness);
        console.log('✅ Proof and public signals generated successfully');

        console.log('🎉 zkProof generation completed successfully!');
        
        // Read the generated files and return their content
        try {
            // Read proof.json
            let proofContent = null;
            try {
                const proofPath = path.join(__dirname, '..', 'proof.json');
                const fs = await import('fs');
                if (fs.existsSync(proofPath)) {
                    const proofData = fs.readFileSync(proofPath, 'utf8');
                    proofContent = JSON.parse(proofData);
                    console.log('📁 Successfully read proof.json content');
                }
            } catch (proofError: any) {
                console.log('⚠️ Could not read proof.json:', proofError.message);
            }
            
            // Read public.json
            let publicContent = null;
            try {
                const publicPath = path.join(__dirname, '..', 'public.json');
                const fs = await import('fs');
                if (fs.existsSync(publicPath)) {
                    const publicData = fs.readFileSync(publicPath, 'utf8');
                    publicContent = JSON.parse(publicData);
                    console.log('📁 Successfully read public.json content');
                }
            } catch (publicError: any) {
                console.log('⚠️ Could not read public.json:', publicError.message);
            }
            
            res.json({
                success: true,
                message: 'zkProof generated successfully',
                witness: 'Generated and saved to witness.wtns',
                proof: proofContent || 'Generated and saved to proof.json',
                publicSignals: publicContent || 'Generated and saved to public.json'
            });
            
        } catch (fileReadError: any) {
            console.log('⚠️ Error reading generated files:', fileReadError.message);
            // Fallback to original response if file reading fails
            res.json({
                success: true,
                message: 'zkProof generated successfully',
                witness: 'Generated and saved to witness.wtns',
                proof: 'Generated and saved to proof.json',
                publicSignals: 'Generated and saved to public.json'
            });
        }

    } catch (error: any) {
        console.error('❌ Failed to generate zkProof:', error);
        res.status(500).json({
            error: 'Failed to generate zkProof',
            details: error.message
        });
    }
});

// OAuth callback handling
app.get('/callback', (req, res) => {
  const { id_token, token, error } = req.query;
  
  if (error) {
    console.log('❌ OAuth error:', error);
    oauthState.completed = true;
    oauthState.isActive = false;
    
    res.send(`
      <html>
        <head>
          <title>OAuth Error</title>
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
            .error { color: #d32f2f; }
            .success { color: #388e3c; }
          </style>
        </head>
        <body>
          <h1 class="error">Login Failed</h1>
          <p>Error: ${error}</p>
          <p>Closing window...</p>
          <script>
            console.log('OAuth error, preparing to send message to main page');
            if (window.opener) {
              console.log('Sending error message to main page');
              window.opener.postMessage({ type: 'oauth_error', error: '${error}' }, '*');
            } else {
              console.log('Main page not found, cannot send message');
            }
            setTimeout(() => {
              window.close();
            }, 2000);
          </script>
        </body>
      </html>
    `);
  } else if (id_token || token) {
    const finalToken = id_token || token;
    console.log('✅ OAuth login successful!');
    console.log('🔑 ID Token:', finalToken);
    
    // Update OAuth state
    oauthState.completed = true;
    oauthState.idToken = finalToken as string;
    oauthState.callbackUrl = req.url;
    
    res.send(`
      <html>
        <head>
          <title>OAuth Success</title>
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
            .success { color: #388e3c; }
          </style>
        </head>
        <body>
          <h1 class="success">Login Successful!</h1>
          <p>ID Token obtained, returning to main page...</p>
          <p>This window will automatically close in 2 seconds</p>
          <script>
            console.log('OAuth successful, preparing to send message to main page');
            if (window.opener) {
              console.log('Sending success message to main page');
              window.opener.postMessage({ 
                type: 'oauth_success', 
                idToken: '${finalToken}',
                callbackUrl: '${req.url}'
              }, '*');
            } else {
              console.log('Main page not found, cannot send message');
            }
            setTimeout(() => {
              window.close();
            }, 2000);
          </script>
        </body>
      </html>
    `);
  } else {
    console.log('⚠️ Unknown callback parameters:', req.query);
    res.send(`
      <html>
        <body>
          <h1>Unknown Callback Parameters</h1>
          <p>Parameters: ${JSON.stringify(req.query)}</p>
          <script>
            console.log('Unknown parameters, preparing to close window');
            setTimeout(() => window.close(), 3000);
          </script>
        </body>
      </html>
    `);
  }
});

// Root path handling OAuth callback
app.get('/', (req, res) => {
  // Check if this is an OAuth callback redirect from Google
  const referer = req.get('Referer');
  const userAgent = req.get('User-Agent');
  const urlContainsOAuthParams = req.url.includes('id_token=') || req.url.includes('error=');
  
  // More lenient detection: check if request is from popup window
  const isFromPopup = req.headers['sec-fetch-site'] === 'same-origin' || 
                     (referer && referer.includes('localhost:5173'));
  
  console.log('🔍 Root path request analysis:', {
    url: req.url,
    referer: referer,
    userAgent: userAgent,
    urlContainsOAuthParams: urlContainsOAuthParams,
    isFromPopup: isFromPopup,
    secFetchSite: req.headers['sec-fetch-site'],
    secFetchMode: req.headers['sec-fetch-mode'],
    headers: req.headers
  });
  
  // If redirected from Google, or URL contains OAuth parameters, or from popup window, return OAuth callback page
  if ((referer && referer.includes('accounts.google.com')) || urlContainsOAuthParams || isFromPopup) {
    console.log('✅ Detected OAuth callback, returning callback page');
    res.setHeader('Cross-Origin-Opener-Policy', 'unsafe-none');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>OAuth Callback</title>
        <style>
          body { font-family: Arial, sans-serif; text-align: center; padding: 50px; background: #f5f5f5; }
          .container { background: white; padding: 40px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); max-width: 500px; margin: 50px auto; }
          .success { color: #388e3c; }
          .loading { color: #1976d2; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1 class="success">✅ OAuth Login Successful!</h1>
          <div id="status">Processing callback...</div>
        </div>
        
        <script>
          console.log('OAuth callback page loaded');
          console.log('Current URL:', window.location.href);
          console.log('URL hash:', window.location.hash);
          
          let idToken = null;
          const statusDiv = document.getElementById('status');
          
          // Get id_token from URL fragment
          if (window.location.hash && window.location.hash.includes('id_token=')) {
            idToken = window.location.hash.split('id_token=')[1].split('&')[0];
            console.log('✅ Successfully extracted ID Token:', idToken);
            statusDiv.innerHTML = '✅ ID Token obtained, sending to main page...';
            sendTokenToMainPage(idToken);
          } else {
            console.log('❌ ID Token not found, showing manual input option');
            showManualInput();
          }
          
          function sendTokenToMainPage(token) {
            // Immediately try to send message to main page
            if (window.opener) {
              console.log('🔔 Sending OAuth success message to main page');
              try {
                window.opener.postMessage({ 
                  type: 'oauth_success', 
                  idToken: token,
                  callbackUrl: window.location.href
                }, '*');
                console.log('✅ postMessage sent successfully');
                statusDiv.innerHTML = '✅ Message sent to main page, closing window...';
                
                // Delay closing window to ensure message is sent
                setTimeout(() => {
                  try {
                    window.close();
                    console.log('✅ Window closed');
                  } catch (e) {
                    console.log('❌ Cannot automatically close window:', e.message);
                    statusDiv.innerHTML = '✅ Message sent, please close this window manually';
                  }
                }, 1000);
              } catch (e) {
                console.error('❌ postMessage failed:', e);
                statusDiv.innerHTML = '❌ Message sending failed: ' + e.message;
              }
            } else {
              console.log('❌ Main page not found (window.opener)');
              statusDiv.innerHTML = '❌ Cannot find main page, please close this window manually';
            }
          }
          
          function showManualInput() {
            statusDiv.innerHTML = \`
              <div style="text-align: left; max-width: 400px; margin: 0 auto;">
                <h3 style="color: #ff9800;">❌ 无法自动获取ID Token</h3>
                <p>请手动输入ID Token:</p>
                <textarea id="manualToken" placeholder="请粘贴完整的ID Token..." 
                         style="width: 100%; height: 100px; margin: 10px 0; padding: 8px; font-family: monospace; font-size: 12px;"></textarea>
                <br>
                <button onclick="submitManualToken()" 
                        style="background: #4CAF50; color: white; border: none; padding: 10px 20px; cursor: pointer; margin-right: 10px;">
                  提交Token
                </button>
                <button onclick="window.close()" 
                        style="background: #f44336; color: white; border: none; padding: 10px 20px; cursor: pointer;">
                  关闭窗口
                </button>
                <div id="manualStatus" style="margin-top: 10px; font-size: 14px;"></div>
              </div>
            \`;
          }
          
          function submitManualToken() {
            const tokenInput = document.getElementById('manualToken');
            const statusEl = document.getElementById('manualStatus');
            const token = tokenInput.value.trim();
            
            if (!token) {
              statusEl.innerHTML = '<span style="color: red;">请输入ID Token</span>';
              return;
            }
            
            console.log('🔑 Manual ID Token submitted:', token);
            statusEl.innerHTML = '<span style="color: green;">正在发送Token...</span>';
            
            // Send to main page
            sendTokenToMainPage(token);
            
            // Also send to server
            fetch('/callback?token=' + encodeURIComponent(token))
              .then(response => response.text())
              .then(data => {
                console.log('✅ Manual token sent to server successfully');
              })
              .catch(error => {
                console.error('❌ Failed to send manual token to server:', error);
              });
          }
          
          // Make submitManualToken available globally
          window.submitManualToken = submitManualToken;
        </script>
      </body>
      </html>
    `);
    return;
  }
  
  // Otherwise return main page
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Dedicated OAuth callback page
app.get('/oauth-callback', (req, res) => {
  res.setHeader('Cross-Origin-Opener-Policy', 'unsafe-none');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>OAuth Callback</title>
      <style>
        body { font-family: Arial, sans-serif; text-align: center; padding: 50px; background: #f5f5f5; }
        .container { background: white; padding: 40px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); max-width: 500px; margin: 50px auto; }
        .success { color: #388e3c; }
        .loading { color: #1976d2; }
        .btn { background: #1976d2; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1 class="success">✅ OAuth Login Successful!</h1>
        <div id="status">Processing callback...</div>
        <button class="btn" onclick="closeAndSend()">Complete and Close</button>
      </div>
      
      <script>
        // Get id_token from URL fragment
        const hash = window.location.hash;
        if (hash && hash.includes('id_token=')) {
          const idToken = hash.split('id_token=')[1].split('&')[0];
          document.getElementById('status').innerHTML = '✅ ID Token obtained, click button to complete flow';
          
          // Function to complete OAuth flow
          function closeAndSend() {
            if (window.opener) {
              console.log('Sending OAuth success message to main page');
              window.opener.postMessage({ 
                type: 'oauth_success', 
                idToken: idToken,
                callbackUrl: window.location.href
              }, '*');
              
              document.getElementById('status').innerHTML = '✅ Message sent, closing window...';
              
              // Try to automatically close window
              setTimeout(() => {
                try {
                  window.close();
                } catch (e) {
                  document.getElementById('status').innerHTML = '✅ Message sent, please close this window manually';
                }
              }, 1000);
            } else {
              document.getElementById('status').innerHTML = '❌ Cannot find main page';
            }
          }
        } else {
          document.getElementById('status').innerHTML = '❌ ID Token not found';
        }
      </script>
    </body>
    </html>
  `);
});

// Handle OAuth callback root path (when Google redirects back)
app.get('/oauth-callback', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>OAuth Callback</title>
      <style>
        body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
        .success { color: #388e3c; }
        .loading { color: #1976d2; }
      </style>
    </head>
    <body>
      <h1 class="loading">Processing OAuth callback...</h1>
      <div id="status">Waiting...</div>
      
      <script>
        // Get id_token from URL fragment
        const hash = window.location.hash;
        if (hash && hash.includes('id_token=')) {
          const idToken = hash.split('id_token=')[1].split('&')[0];
          document.getElementById('status').innerHTML = '✅ ID Token obtained, processing...';
          
          // Send token to main page
          if (window.opener) {
            window.opener.postMessage({ 
              type: 'oauth_success', 
              idToken: idToken,
              callbackUrl: window.location.href
            }, '*');
            
            // Delay closing window
            setTimeout(() => {
              document.getElementById('status').innerHTML = '✅ Processing complete, closing window...';
              window.close();
            }, 2000);
          } else {
            document.getElementById('status').innerHTML = '❌ Cannot find main page';
          }
        } else {
          document.getElementById('status').innerHTML = '❌ ID Token not found';
        }
      </script>
    </body>
    </html>
  `);
});

// Dedicated page to handle OAuth callback
app.get('/oauth-callback', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>OAuth Callback</title>
      <style>
        body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
        .success { color: #388e3c; }
        .loading { color: #1976d2; }
      </style>
    </head>
    <body>
      <h1 class="loading">Processing OAuth callback...</h1>
      <div id="status">Waiting...</div>
      
      <script>
        // Get id_token from URL fragment
        const hash = window.location.hash;
        if (hash && hash.includes('id_token=')) {
          const idToken = hash.split('id_token=')[1].split('&')[0];
          document.getElementById('status').innerHTML = '✅ ID Token obtained, processing...';
          
          // Send token to main page
          if (window.opener) {
            window.opener.postMessage({ 
              type: 'oauth_success', 
              idToken: idToken,
              callbackUrl: window.location.href
            }, '*');
            
            // Delay closing window
            setTimeout(() => {
              document.getElementById('status').innerHTML = '✅ Processing complete, closing window...';
              window.close();
            }, 2000);
          } else {
            document.getElementById('status').innerHTML = '❌ Cannot find main page';
          }
        } else {
          document.getElementById('status').innerHTML = '❌ ID Token not found';
        }
      </script>
    </body>
    </html>
  `);
});

// API route: Get proof.json content
app.get('/api/proof', async (req, res) => {
  try {
    const fs = await import('fs');
    const proofPath = path.join(__dirname, '..', 'proof.json');
    
    if (!fs.existsSync(proofPath)) {
      return res.status(404).json({ error: 'proof.json not found' });
    }
    
    const proofData = fs.readFileSync(proofPath, 'utf8');
    const proof = JSON.parse(proofData);
    
    console.log('📁 Proof data served via API');
    res.json(proof);
    
  } catch (error) {
    console.error('❌ Failed to read proof.json:', error);
    res.status(500).json({ error: 'Failed to read proof.json' });
  }
});

// API route: Get input.json content
app.get('/api/input', async (req, res) => {
  try {
    const fs = await import('fs');
    const inputPath = path.join(__dirname, '..', 'circuits', 'input.json');
    
    if (!fs.existsSync(inputPath)) {
      return res.status(404).json({ error: 'input.json not found' });
    }
    
    const inputData = fs.readFileSync(inputPath, 'utf8');
    const input = JSON.parse(inputData);
    
    console.log('📁 Input data served via API');
    res.json(input);
    
  } catch (error) {
    console.error('❌ Failed to read input.json:', error);
    res.status(500).json({ error: 'Failed to read input.json' });
  }
});

// API route: Fund zkAddress with Alice's account
app.post('/api/fund-zkaddress', async (req, res) => {
  try {
    console.log('💰 Starting fund zkAddress...');
    
    const { zkAddress, amount } = req.body;
    
    if (!zkAddress || !amount) {
      return res.status(400).json({ 
        error: 'Missing required parameters',
        required: ['zkAddress', 'amount']
      });
    }
    
    console.log('📋 Fund parameters:', { zkAddress, amount });
    
    // Create Polkadot client
    const client = new PolkadotClient();
    
    try {
      // Connect to local chain
      await client.connect('ws://127.0.0.1:9944');
      console.log('✅ Connected to local Polkadot chain');
      
      // Get API instance
      const api = client.getApi();
      
      try {
        // Wait for API to be ready
        await api.isReady;
        console.log("✅ API is ready");
      
        // Check if balances module exists
        if (!api.tx?.balances) {
          throw new Error(`Balances module not found. Available modules: ${Object.keys(api.tx || {}).join(', ')}`);
        }
        
        // Convert DOT amount to smallest unit (10^12 for DOT) using BigInt and hex string
        const DOT_DECIMALS = 12;
        
        // Use BigInt to handle large numbers safely
        const amountStr = amount.toString();
        const [integerPart, decimalPart = ''] = amountStr.split('.');
        
        // Pad decimal part to 12 digits or truncate if longer
        const paddedDecimal = (decimalPart + '0'.repeat(DOT_DECIMALS)).substring(0, DOT_DECIMALS);
        
        // Combine integer and decimal parts
        const fullAmountStr = integerPart + paddedDecimal;
        const amountInSmallestUnit = BigInt(fullAmountStr);
        
        // Convert BigInt to hex string for Polkadot API
        const amountHex = '0x' + amountInSmallestUnit.toString(16);
        
        console.log(`🔄 Converting ${amount} DOT to ${amountInSmallestUnit.toString()} smallest units (hex: ${amountHex})`);
        
        // Create Alice keypair from known seed
        const { Keyring } = await import('@polkadot/keyring');
        const keyring = new Keyring({ type: 'sr25519' });
        const alice = keyring.addFromUri('//Alice', { name: 'Alice default' });
        
        console.log(`👤 Alice address: ${alice.address}`);
        
        // Check Alice's balance first
        const aliceAccountInfo = await api.query.system.account(alice.address);
        const aliceBalanceData = (aliceAccountInfo as any).data;
        const aliceBalance = aliceBalanceData.free.toString();
        console.log(`💰 Alice's balance: ${aliceBalance} smallest units (${(BigInt(aliceBalance) / BigInt(10**12)).toString()} DOT)`);
        
        // Create MultiAddress for recipient
        const recipientMultiAddress = api.createType("MultiAddress", {
          Id: zkAddress
        });
        console.log("✅ Created recipientMultiAddress:", recipientMultiAddress);
        
        // Create transfer call using hex string for large number support
        const transferCall = api.tx.balances.transferKeepAlive(
          recipientMultiAddress,
          api.createType('Compact<u128>', amountHex)
        );
        console.log("✅ Transfer call created:", transferCall);
        
        // Sign and send the transaction with finalization wait
        console.log("🔄 Signing and sending transaction...");
        const txHash = await new Promise((resolve, reject) => {
          transferCall.signAndSend(alice, ({ status, events, dispatchError }) => {
            console.log(`🔄 Transaction status: ${status.type}`);
            
            if (status.isInBlock) {
              console.log(`✅ Transaction included in block: ${status.asInBlock.toHex()}`);
            }
            
            if (status.isFinalized) {
              console.log(`✅ Transaction finalized in block: ${status.asFinalized.toHex()}`);
              resolve(status.asFinalized.toHex());
            }
            
            if (dispatchError) {
              if (dispatchError.isModule) {
                const decoded = api.registry.findMetaError(dispatchError.asModule);
                const { docs, name, section } = decoded;
                reject(new Error(`${section}.${name}: ${docs.join(' ')}`));
              } else {
                reject(new Error(dispatchError.toString()));
              }
            }
          }).catch(reject);
        });
        
        console.log('✅ Fund transaction finalized:', txHash);
        
        res.json({
          success: true,
          message: 'zkAddress funded successfully',
          txHash: txHash,
          fromAddress: alice.address,
          toAddress: zkAddress,
          amount: amount,
          amountInSmallestUnit: amountInSmallestUnit.toString()
        });
        
      } catch (apiError) {
        console.error('❌ API operation failed:', apiError);
        throw new Error(`API operation failed: ${apiError instanceof Error ? apiError.message : String(apiError)}`);
      }
      
    } finally {
      // Always disconnect
      await client.disconnect();
    }
    
  } catch (error) {
    console.error('❌ Fund zkAddress failed:', error);
    res.status(500).json({ 
      error: 'Fund zkAddress failed', 
      details: String(error),
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// API route: Query address balance
app.post('/api/query-balance', async (req, res) => {
  try {
    console.log('🔍 Starting balance query...');
    
    const { address } = req.body;
    
    if (!address) {
      return res.status(400).json({ 
        error: 'Missing required parameter: address'
      });
    }
    
    console.log('📋 Query parameters:', { address });
    
    // Create Polkadot client
    const client = new PolkadotClient();
    
    try {
      // Connect to local chain
      await client.connect('ws://127.0.0.1:9944');
      console.log('✅ Connected to local Polkadot chain');
      
      // Get API instance
      const api = client.getApi();
      
      try {
        // Wait for API to be ready
        await api.isReady;
        console.log("✅ API is ready");
        
        // Query account balance
        const accountInfo = await api.query.system.account(address);
        console.log('✅ Account info retrieved:', accountInfo);
        
        // Extract balance data
        const balanceData = (accountInfo as any).data;
        const freeBalance = balanceData.free.toString();
        const reservedBalance = balanceData.reserved.toString();
        const frozenBalance = balanceData.frozen ? balanceData.frozen.toString() : '0';
        
        console.log(`💰 Balance details:`, {
          free: freeBalance,
          reserved: reservedBalance,
          frozen: frozenBalance
        });
        
        res.json({
          success: true,
          address: address,
          balance: freeBalance,
          reserved: reservedBalance,
          frozen: frozenBalance,
          total: (BigInt(freeBalance) + BigInt(reservedBalance)).toString()
        });
        
      } catch (apiError) {
        console.error('❌ API operation failed:', apiError);
        throw new Error(`API operation failed: ${apiError instanceof Error ? apiError.message : String(apiError)}`);
      }
      
    } finally {
      // Always disconnect
      await client.disconnect();
    }
    
  } catch (error) {
    console.error('❌ Balance query failed:', error);
    res.status(500).json({ 
      error: 'Balance query failed', 
      details: String(error),
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// API route: Execute zkLogin transfer
app.post('/api/zklogin-transfer', async (req, res) => {
  try {
    console.log('🚀 Starting zkLogin transfer...');
    
    const { zkLoginAccount, amount, recipientAddress } = req.body;
    
    if (!zkLoginAccount || !amount || !recipientAddress) {
      return res.status(400).json({ 
        error: 'Missing required parameters',
        required: ['zkLoginAccount', 'amount', 'recipientAddress']
      });
    }
    
    console.log('📋 Transfer parameters:', { amount, recipientAddress });
    console.log('🔐 zkLogin account:', zkLoginAccount);
    
    // Create Polkadot client
    const client = new PolkadotClient();
    
    try {
      // Connect to local chain
      await client.connect('ws://127.0.0.1:9944');
      console.log('✅ Connected to local Polkadot chain');
      
      // Get API instance
      const api = client.getApi();
      
      try {
        // 等待 API 就绪
        await api.isReady;
        console.log("✅ API is ready");
      
        // 检查 balances 模块是否存在
        if (!api.tx?.balances) {
          throw new Error(`Balances module not found. Available modules: ${Object.keys(api.tx || {}).join(', ')}`);
        }
        
        // Use BigInt to handle large numbers safely
        const amountStr = amount.toString();
        const [integerPart, decimalPart = ''] = amountStr.split('.');
        const DOT_DECIMALS = 12;
        
        // Pad decimal part to 12 digits or truncate if longer
        const paddedDecimal = (decimalPart + '0'.repeat(DOT_DECIMALS)).substring(0, DOT_DECIMALS);
        
        // Combine integer and decimal parts
        const fullAmountStr = integerPart + paddedDecimal;
        const amountInSmallestUnit = BigInt(fullAmountStr);
        
        // Convert BigInt to hex string for Polkadot API
        const amountHex = '0x' + amountInSmallestUnit.toString(16);
        
        console.log("🔄 Creating transfer call...");
        // Create MultiAddress for recipient
        const recipientMultiAddress = api.createType("MultiAddress", {
          Id: recipientAddress  // 使用 Id 变体，因为 recipientAddress 是一个账户地址
        });
        console.log("✅ Created recipientMultiAddress:", recipientMultiAddress);
        
        // Create transfer call with proper type conversion
        const call = (api.tx.balances as any).transferKeepAlive(
          recipientMultiAddress,
          api.createType('Compact<u128>', amountHex), // 使用十六进制字符串支持大数
        );
        console.log("✅ Transfer call created:", call);
        
        if (!call) {
          throw new Error('Failed to create transfer call');
        }
        
        // Create account object for prepareCall
        let suiFields = zkLoginAccount.suiFields;
        
        if (!suiFields) {
          console.log("⚠️ Warning: suiFields not found in zkLoginAccount, regenerating...");
          
          try {
            // 重新生成 suiFields
            const { generate_zk_input } = await import('./7.generate_zk_proof.js');
            const { generate_ephemeral_key } = await import('./1.generate_ephemeral_key.js');
            
            // 使用存储的私钥重新生成 ephemeral keypair
            const privateKey = generateAndStorePrivateKey();
            const ephemeralKeypair = generate_ephemeral_key(privateKey);
            
            // 重新生成 zkInput 和 suiFields
            const { zkInput, zkAddress: _, suiFields: newSuiFields } = await generate_zk_input(
              ephemeralKeypair,
              zkLoginAccount.jwt,
              zkLoginAccount.userSalt || "default_salt", // 使用默认值如果没有
              zkLoginAccount.maxEpoch || "1000",        // 使用默认值如果没有
              zkLoginAccount.randomness || "default_randomness" // 使用默认值如果没有
            );
            
            suiFields = newSuiFields;
            console.log("✅ Successfully regenerated suiFields:", suiFields);
            
          } catch (regenerateError) {
            console.error("❌ Failed to regenerate suiFields:", regenerateError);
            throw new Error(`Failed to regenerate suiFields: ${regenerateError instanceof Error ? regenerateError.message : String(regenerateError)}`);
          }
        }
        
        // 从 proof.json 文件读取 proof 数据
        let proofData;
        try {
          const fs = await import('fs');
          const proofPath = path.join(__dirname, '..', 'proof.json');
          
          if (!fs.existsSync(proofPath)) {
            throw new Error('proof.json not found');
          }
          
          const proofContent = fs.readFileSync(proofPath, 'utf8');
          proofData = JSON.parse(proofContent);
          console.log('✅ Successfully read proof.json:', proofData);
        } catch (proofError) {
          console.error('❌ Failed to read proof.json:', proofError);
          throw new Error(`Failed to read proof.json: ${proofError instanceof Error ? proofError.message : String(proofError)}`);
        }
        
        const account = {
          address: zkLoginAccount.address,
          jwt: zkLoginAccount.jwt,
          proof: proofData, // 使用从 proof.json 读取的数据
          suiFields: suiFields, // 使用生成的 suiFields
          ephPrivateKey: zkLoginAccount.ephPrivateKey,
          epoch: zkLoginAccount.epoch
        };
        console.log("account is " , account)
        
        const { uxt, address: zkAddress, zkMaterial, inputData } = await prepareCall(api, account, call);

        console.log("in zklogin-transfer: uxt is " , uxt)
        console.log("in zklogin-transfer:zkAddress is " , zkAddress)
        console.log("in zklogin-transfer:zkMaterial is " , zkMaterial)
        console.log('📤 construct zkLogin transfer ok ...', call);
        
        // Create zkLogin call
        console.log('🔄 Creating zkLogin call...');
        
        // Check if zkLogin module exists
        if (!api.tx?.zkLogin) {
          throw new Error('zkLogin module not found. Available modules: ' + Object.keys(api.tx || {}).join(', '));
        }
        console.log("Successfully found zkLogin module")
        
        console.log("🔄 Creating zkLogin call with parameters:");
        console.log("  - uxt:", uxt);
        console.log("  - zkAddress:", zkAddress);
        console.log("  - zkMaterial:", zkMaterial);
        
        // 根据错误信息，链期望的 zk_material 应该是一个枚举类型
        // 错误显示：{"_enum":{"V1":"PrimitiveZkloginZkMaterialV1"}}
        // 这说明链期望的是 { _enum: { V1: zkMaterial } } 格式
        
        // 创建 MultiAddress 类型的 addressSeed
        console.log("🔄 Creating MultiAddress for addressSeed...");
        const addressSeed = api.createType("MultiAddress", {
          Id: zkAddress  // 使用 Id 变体，因为 zkAddress 是一个账户地址
        });
        console.log("✅ Created addressSeed:", addressSeed);
        
        // 根据你提供的例子，链期望的格式是 { V1: { ... } }，不是枚举格式
        // 需要重新构建 zkMaterial 对象以匹配链的期望
        
        console.log("🔄 Rebuilding zkMaterial according to your example...");
        
        // 根据你的例子，链期望的格式是：
        // ZkMaterial<Moment> = { V1: ZkMaterialV1<Moment> }
        // 其中字段名应该是 snake_case 格式
        
        // 从 zkMaterial 中提取字段，使用 any 类型绕过类型检查
        // 根据你的截图，kid 应该是 Bytes 类型，期望 "0x prefixed hex" 格式
        
        // 重要：直接从原始的 googleJwkId 中获取 kid，而不是从已经创建的 zkMaterial 中获取
        // 因为 api.createType 可能没有正确保存我们的 kid 值
        
        // 获取 kid 并转换为正确的格式，使用我们定义的类型
        let kidValue: Bytes = zkMaterial.kid; // Bytes 类型，对应 Vec<u8> in Rust
        
        // // 尝试从多个来源获取 kid
        // if ((zkMaterial as any).source?.kid && (zkMaterial as any).source.kid.length > 0) {
        //   // 从 zkMaterial.source.kid 获取
        //   if ((zkMaterial as any).source.kid instanceof Uint8Array) {
        //     kidValue = '0x' + Array.from((zkMaterial as any).source.kid as Uint8Array)
        //       .map((byte: any) => byte.toString(16).padStart(2, '0'))
        //       .join('');
        //   } else {
        //     kidValue = (zkMaterial as any).source.kid;
        //   }
        // } else {
        //   // 如果 zkMaterial 中没有 kid，使用我们之前创建的 googleJwkId 中的 kid
        //   // 这里需要从 prepareCall 函数中传递过来
        //   console.log("⚠️ Warning: kid not found in zkMaterial, using fallback");
          
        //   // 从 account 中重新解析 JWT header 获取 kid
        //   const jwtParts = account.jwt.split(".");
        //   if (jwtParts.length > 0) {
        //     try {
        //       const jwtHeader = jwtParts[0];
        //       const decodedHeader = atob(jwtHeader);
        //       const headerObj = JSON.parse(decodedHeader);
        //       const kidString = headerObj.kid;
              
        //       if (kidString) {
        //         const kidBytes = new TextEncoder().encode(kidString);
        //         kidValue = '0x' + Array.from(kidBytes)
        //           .map((byte: any) => byte.toString(16).padStart(2, '0'))
        //           .join('');
        //         console.log("✅ Retrieved kid from JWT header fallback:", kidValue);
        //       } else {
        //         kidValue = '0x0000000000000000000000000000000000000000000000000000000000000000';
        //         console.log("❌ No kid found in JWT header");
        //       }
        //     } catch (error) {
        //       kidValue = '0x0000000000000000000000000000000000000000000000000000000000000000';
        //       console.log("❌ Error parsing JWT header fallback:", error);
        //     }
        //   } else {
        //     kidValue = '0x0000000000000000000000000000000000000000000000000000000000000000';
        //     console.log("❌ Invalid JWT format");
        //   }
        // }
        
        console.log("🔍 Debug: Final kid value:", kidValue);
        const jwtParts = account.jwt.split(".");
        const jwtHeader = jwtParts[0];
        const decodedHeader = atob(jwtHeader);
        const headerObj = JSON.parse(decodedHeader);


        // const proofpoints = api.createType('PrimitiveZkloginZkInputZkLoginProof', inputData);

        const finalinput = api.createType('PrimitiveZkloginZkInputZkLoginInputs', {
          proofPoints: inputData,
          issBase64Details: zkMaterial.inputs.issBase64Details,
          header: zkMaterial.inputs.header
          });

        // 使用 api.createType 创建 finalZkMaterial，确保类型正确
        const finalZkMaterial = api.createType('PrimitiveZkloginVersionedZkMaterial', {
          V1: {
            provider: api.createType('PrimitiveZkloginJwkProvider', 'Google'), // 使用更新后的枚举类型名称
            kid: headerObj.kid, // 使用转换后的 kid 值
            inputs: finalinput, // 使用 api.createType 创建 inputs
            ephkey_expire_at: api.createType('u64', zkMaterial.ephkeyExpireAt) // 使用 api.createType 创建 ephkey_expire_at
          }
        });
                 console.log("inputData is ", inputData)

        console.log("finalZkMaterial is tohuman ", finalZkMaterial.toHuman())

        console.log("finalZkMaterial.V1 is ", finalZkMaterial.asV1)
        console.log("finalZkMaterial.V1.inputs is ", finalZkMaterial.asV1.inputs)
        console.log("finalZkMaterial.V1.inputs.proofPoints is ", finalZkMaterial.asV1.inputs.proofPoints)

        console.log("finalZkMaterial.V1 is  to human", finalZkMaterial.asV1.toHuman())
        console.log("finalZkMaterial.V1.inputs is  to human", finalZkMaterial.asV1.inputs.toHuman())
        console.log("finalZkMaterial.V1.inputs.proofPoints is  to human", finalZkMaterial.asV1.inputs.proofPoints.toHuman())
        
        console.log("✅ Rebuilt zkMaterial:", finalZkMaterial);
        console.log("✅ Final zkMaterial type:", typeof finalZkMaterial);
        
        console.log("🔍 Debug: Final parameters for submitZkloginUnsigned:");
        console.log("  - uxt type:", typeof uxt, "value:", uxt);
        console.log("  - addressSeed type:", typeof addressSeed, "value:", addressSeed);
        console.log("  - finalZkMaterial type:", typeof finalZkMaterial, "value:", finalZkMaterial);
        
        // 检查 zkLogin 模块的方法
        console.log("🔍 Debug: zkLogin module methods:", Object.keys(api.tx.zkLogin || {}));
        console.log("🔍 Debug: submitZkloginUnsigned method:", (api.tx.zkLogin as any)?.submitZkloginUnsigned);
        
        // 尝试创建 zkLogin 调用
        let zkLoginCall;
        try {
          console.log("🔄 Creating zkLogin call...");
          console.log("🔍 Debug: API tx.zkLogin:", api.tx.zkLogin);
          console.log("🔍 Debug: submitZkloginUnsigned method:", (api.tx.zkLogin as any)?.submitZkloginUnsigned);
          console.log("🔍 Debug: Method metadata:", (api.tx.zkLogin as any)?.submitZkloginUnsigned?.meta);
          
          // 将 uxt 包装成 Bytes 类型
          const uxtBytes = api.createType('Bytes', uxt);
          console.log("🔍 Debug: uxtBytes created:", uxtBytes);
          
          zkLoginCall = (api.tx.zkLogin as any).submitZkloginUnsigned(
            uxtBytes,
            addressSeed,
            finalZkMaterial
          );
          console.log('✅ zkLogin call created successfully:', zkLoginCall);
        } catch (error: any) {
          console.error("❌ Failed to create zkLogin call:", error);
          console.error("❌ Error details:", error.message);
          console.error("❌ Error stack:", error.stack);
          
          // 尝试使用不同的参数格式
          try {
            console.log("🔄 Retry: Converting uxt to hex...");
            const uxtHex = '0x' + Array.from(uxt).map(byte => byte.toString(16).padStart(2, '0')).join('');
            const uxtHexBytes = api.createType('Bytes', uxtHex);
            console.log("🔍 Debug: uxtHexBytes created:", uxtHexBytes);
            
            zkLoginCall = (api.tx.zkLogin as any).submitZkloginUnsigned(
              uxtHexBytes,
              addressSeed,
              finalZkMaterial
            );
            console.log('✅ zkLogin call created with hex uxt:', zkLoginCall);
          } catch (retryError: any) {
            console.error("❌ Retry also failed:", retryError.message);
            throw new Error(`Failed to create zkLogin call: ${error.message}. Retry failed: ${retryError.message}`);
          }
        }
        
        // Convert to hex
        const zkLoginCallHex = zkLoginCall.toHex();
        console.log('✅ zkLogin call hex:', zkLoginCallHex);

        let sumbit_onchain = await api.rpc.author.submitAndWatchExtrinsic(zkLoginCallHex, (result) => {
          console.log("result is ", result)
        });
        console.log("sumbit_onchain is ", sumbit_onchain)

        
        // Return success result
        res.json({
          success: true,
          message: 'zkLogin call created successfully',
          zkLoginCall: zkLoginCallHex,
          uxt: uxt,
          zkAddress: zkAddress,
          zkMaterial: zkMaterial
        });
        
      } catch (apiError) {
        console.error('❌ API operation failed:', apiError);
        throw new Error(`API operation failed: ${apiError instanceof Error ? apiError.message : String(apiError)}`);
      }
      
    } finally {
      // Always disconnect
      await client.disconnect();
    }
    
  } catch (error) {
    console.error('❌ zkLogin transfer failed:', error);
    res.status(500).json({ 
      error: 'zkLogin transfer failed', 
      details: String(error),
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🌐 Web server started on port ${PORT}`);
  console.log(`🔗 Access URL: http://localhost:${PORT}`);
  console.log(`📁 Static files directory: ${path.join(__dirname, '../public')}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🔄 Shutting down server...');
  process.exit(0);
}); 