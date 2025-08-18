import { ApiPromise, WsProvider } from '@polkadot/api';
import { SubmittableExtrinsic } from '@polkadot/api/types';
import { ISubmittableResult } from '@polkadot/types/types';
import { createPair } from '@polkadot/keyring';
import { hexToU8a } from '@polkadot/util';
import { ed25519PairFromSeed as ed25519FromSeed, ethereumEncode } from '@polkadot/util-crypto';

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
// 根据链的类型定义，使用正确的类型
// 注意：这些类型应该从你的类型定义文件导入，这里只是临时定义
// 根据链的类型定义，使用正确的 Polkadot 类型
import type { Bytes, Compact, Enum, Null, Option, Result, Struct, Text, U8aFixed, Vec, bool, u128, u32, u64, u8 } from '@polkadot/types-codec';
import { U256 } from '@polkadot/types-codec';

// 正确的类型定义，对应你的链上类型
interface ZkloginSupportJwkJwkProvider {
  readonly isGoogle: boolean;
  readonly isTwitch: boolean;
  readonly isFacebook: boolean;
  readonly isKakao: boolean;
  readonly isApple: boolean;
  readonly isSlack: boolean;
  readonly type: 'Google' | 'Twitch' | 'Facebook' | 'Kakao' | 'Apple' | 'Slack';
}

interface ZkloginSupportJwkJwkId {
  readonly provider: ZkloginSupportJwkJwkProvider;
  readonly kid: Bytes; // 正确的类型：Bytes，对应 U8aFixed
}

interface ZkloginSupportZkInputZkLoginProof {
  readonly a: Vec<U256>;        // 正确的类型：Vec<U256>
  readonly b: Vec<Vec<U256>>;   // 正确的类型：Vec<Vec<U256>>
  readonly c: Vec<U256>;        // 正确的类型：Vec<U256>
}

interface ZkloginSupportZkInputClaim {
  readonly value: U256;         // 正确的类型：U256
  readonly indexMod4: u8;       // 正确的类型：u8
}

interface ZkloginSupportZkInputZkLoginInputs {
  readonly proofPoints: ZkloginSupportZkInputZkLoginProof;
  readonly issBase64Details: ZkloginSupportZkInputClaim;
  readonly header: U256;        // 正确的类型：U256
}

interface ZkloginSupportZkMaterial {
  readonly source: ZkloginSupportJwkJwkId;
  readonly inputs: ZkloginSupportZkInputZkLoginInputs;
  readonly ephkeyExpireAt: u32;     // 正确的类型：u32
  readonly ephPubkey: U8aFixed;     // 正确的类型：U8aFixed
}
// Account interface for zkLogin
export interface ZkLoginAccount {
  address: string;
  jwt: string;
  proof: any;
  input: any;
  ephPrivateKey: string;
  epoch: number;
}

export class PolkadotClient {
  private api: ApiPromise | null = null;
  private wsProvider: WsProvider | null = null;

  /**
   * Connect to local Polkadot chain
   * @param wsUrl WebSocket connection URL, defaults to local port 9944
   */
  async connect(wsUrl: string = 'ws://127.0.0.1:9944'): Promise<void> {
    try {
      console.log(`Connecting to local Polkadot chain: ${wsUrl}`);
      
      this.wsProvider = new WsProvider(wsUrl);
      this.api = await ApiPromise.create({ 
        provider: this.wsProvider,
        throwOnConnect: true,
        noInitWarn: true
      });
      
      // Wait for API to be ready
      await this.api.isReady;
      
      console.log('✅ Successfully connected to local Polkadot chain');
      console.log(`Chain name: ${this.api.runtimeChain.toString()}`);
      console.log(`Chain version: ${this.api.runtimeVersion.toString()}`);
      
    } catch (error) {
      console.error('❌ Failed to connect to local Polkadot chain:', error);
      throw error;
    }
  }

  /**
   * Get API instance
   */
  getApi(): ApiPromise {
    if (!this.api) {
      throw new Error('Please call connect() method first to connect to the chain');
    }
    return this.api;
  }

  /**
   * Prepare zkLogin call with necessary materials
   * @param api Polkadot API instance
   * @param account zkLogin account information
   * @param call The extrinsic call to prepare
   * @returns Prepared call materials
   */
  async prepareCall(
    api: ApiPromise,
    account: ZkLoginAccount,
    call: SubmittableExtrinsic<'promise', ISubmittableResult> | string
  ) {
    try {
      console.log('Preparing zkLogin call...');
      
      if (typeof call === 'string') {
        const _call = api.createType('Call', call);
        call = api.tx[_call.section][_call.method](..._call.args);
      }

      const jwkProvider = api.createType<ZkloginSupportJwkJwkProvider>(
        "ZkloginSupportJwkJwkProvider",
        "Google"
      );
      // Parse JWT header to get kid
      const jwtHeader = JSON.parse(atob(account.jwt.split('.')[0]));
      
      // Create zkMaterial using real proof and input data
      const zkMaterial = {
        V1: {
          provider: 'Google',
          kid: jwtHeader.kid,
          inputs: {
            proofPoints: {
              a: account.proof.pi_a.map((point: string) => `0x${BigInt(point).toString(16)}`),
              b: account.proof.pi_b.map((row: string[]) => 
                row.map((point: string) => `0x${BigInt(point).toString(16)}`)
              ),
              c: account.proof.pi_c.map((point: string) => `0x${BigInt(point).toString(16)}`)
            }
          },
          issBase64Details: {
            value: BigInt(account.input.iss_index_b64 || 0),
            indexMod4: parseInt(account.input.iss_length_b64 || '0') % 4,
            header: BigInt(account.input.iss_length_b64 || 0),
            ephkeyExpireAt: BigInt(account.epoch)
          }
        }
      };

      // Create signing keypair from ephemeral private key
      const signingKeypair = createPair(
        { 
          toSS58: (address) => ethereumEncode(address), 
          type: 'ed25519' 
        },
        ed25519FromSeed(hexToU8a(account.ephPrivateKey))
      );

      // Get nonce for the account
      const { nonce }: any = await api.query.system.account(account.address);
      
      // Sign the call
      const uxt = call.sign(signingKeypair, {
        blockHash: api.genesisHash,
        genesisHash: api.genesisHash,
        nonce: nonce,
        runtimeVersion: api.runtimeVersion,
      });

      console.log('✅ zkLogin call prepared successfully');
      
      return {
        uxt: uxt.toU8a(),
        zkMaterial,
        address: account.address,
      };
      
    } catch (error) {
      console.error('❌ Failed to prepare zkLogin call:', error);
      throw error;
    }
  }

  /**
   * Sign transaction using zkLogin (returns transaction object)
   * @param account zkLogin account information
   * @param tx Transaction object with address and method
   * @returns zkLogin transaction object ready for submission
   */
  async signTransaction(account: ZkLoginAccount, tx: { address: string; method: any }) {
    try {
      console.log('Signing transaction with zkLogin...');
      
      const api = this.getApi();
      
      // Prepare the call
      const { uxt, address, zkMaterial } = await this.prepareCall(
        api,
        account,
        tx.method
      );

      // Create zkLogin call
      const zkLoginCall = api.tx.zkLogin.submitZkloginUnsigned(
        uxt,
        address,
        zkMaterial
      );

      console.log('✅ Transaction signed successfully');
      return zkLoginCall;
      
    } catch (error) {
      console.error('❌ Failed to sign transaction:', error);
      throw error;
    }
  }

  /**
   * Submit signed transaction to the chain
   * @param signedTx The signed transaction from signTransaction
   * @returns Transaction result with status and block hash
   */
  async submitTransaction(signedTx: SubmittableExtrinsic<'promise', ISubmittableResult>) {
    try {
      console.log('Submitting transaction to chain...');
      
      // Submit and wait for result
      const result = await new Promise<{ result: 'success' | 'failed'; blockHash?: string; error?: string }>((resolve, reject) => {
        let isSuccessful = false;
        let blockHash: string | undefined;

        signedTx
          .send(({ events = [], status }) => {
            console.log('Transaction status:', status.type);
            
            if (status.isInBlock) {
              blockHash = status.asInBlock.toHex();
              console.log('Included at block hash', blockHash);
              console.log('Events:');

              events.forEach(({ event: { data, method, section }, phase }) => {
                console.log(
                  '\t',
                  phase.toString(),
                  `: ${section}.${method}`,
                  data.toString()
                );
                if (`${section}.${method}` === 'system.ExtrinsicSuccess') {
                  isSuccessful = true;
                }
              });
              
              resolve({
                result: isSuccessful ? 'success' : 'failed',
                blockHash
              });
            } else if (status.isFinalized) {
              resolve({
                result: isSuccessful ? 'success' : 'failed',
                blockHash
              });
              console.log('Finalized block hash', status.asFinalized.toHex());
            }
          })
          .catch((e) => {
            console.log('Transaction submission failed', e);
            resolve({
              result: 'failed',
              error: e.message
            });
          });
      });

      if (result.result === 'success') {
        console.log('✅ Transaction submitted successfully');
      } else {
        console.log('❌ Transaction submission failed');
      }

      return result;
      
    } catch (error) {
      console.error('❌ Failed to submit transaction:', error);
      throw error;
    }
  }

  /**
   * Complete zkLogin transaction flow: sign and submit
   * @param account zkLogin account information
   * @param tx Transaction object with address and method
   * @returns Transaction result
   */
  async completeZkLoginTransaction(account: ZkLoginAccount, tx: { address: string; method: any }) {
    try {
      console.log('🚀 Starting complete zkLogin transaction flow...');
      
      // Step 1: Sign the transaction
      const signedTx = await this.signTransaction(account, tx);
      
      // Step 2: Submit to chain
      const result = await this.submitTransaction(signedTx);
      
      return result;
      
    } catch (error) {
      console.error('❌ Complete zkLogin transaction failed:', error);
      throw error;
    }
  }

  /**
   * Submit signed transaction to the chain
   * @param signedTx The signed transaction from signTransaction
   * @returns Transaction result with status and block hash
   */
  async submitTransaction(signedTx: SubmittableExtrinsic<'promise', ISubmittableResult>) {
    try {
      console.log('Submitting transaction to chain...');
      
      // Submit and wait for result
      const result = await new Promise<{ result: 'success' | 'failed'; blockHash?: string; error?: string }>((resolve, reject) => {
        let isSuccessful = false;
        let blockHash: string | undefined;

        signedTx
          .send(({ events = [], status }) => {
            console.log('Transaction status:', status.type);
            
            if (status.isInBlock) {
              blockHash = status.asInBlock.toHex();
              console.log('Included at block hash', blockHash);
              console.log('Events:');

              events.forEach(({ event: { data, method, section }, phase }) => {
                console.log(
                  '\t',
                  phase.toString(),
                  `: ${section}.${method}`,
                  data.toString()
                );
                if (`${section}.${method}` === 'system.ExtrinsicSuccess') {
                  isSuccessful = true;
                }
              });
              
              resolve({
                result: isSuccessful ? 'success' : 'failed',
                blockHash
              });
            } else if (status.isFinalized) {
              resolve({
                result: isSuccessful ? 'success' : 'failed',
                blockHash
              });
              console.log('Finalized block hash', status.asFinalized.toHex());
            }
          })
          .catch((e) => {
            console.log('Transaction submission failed', e);
            resolve({
              result: 'failed',
              error: e.message
            });
          });
      });

      if (result.result === 'success') {
        console.log('✅ Transaction submitted successfully');
      } else {
        console.log('❌ Transaction submission failed');
      }

      return result;
      
    } catch (error) {
      console.error('❌ Failed to submit transaction:', error);
      throw error;
    }
  }

  /**
   * Complete zkLogin transaction flow: sign and submit
   * @param account zkLogin account information
   * @param tx Transaction object with address and method
   * @returns Transaction result
   */
  async completeZkLoginTransaction(account: ZkLoginAccount, tx: { address: string; method: any }) {
    try {
      console.log('🚀 Starting complete zkLogin transaction flow...');
      
      // Step 1: Sign the transaction
      const signedTx = await this.signTransaction(account, tx);
      
      // Step 2: Submit to chain
      const result = await this.submitTransaction(signedTx);
      
      return result;
      
    } catch (error) {
      console.error('❌ Complete zkLogin transaction failed:', error);
      throw error;
    }
  }

  /**
   * Disconnect
   */
  async disconnect(): Promise<void> {
    if (this.api) {
      await this.api.disconnect();
      this.api = null;
    }
    if (this.wsProvider) {
      this.wsProvider.disconnect();
      this.wsProvider = null;
    }
    console.log('✅ Disconnected from Polkadot chain');
  }

  /**
   * Check connection status
   */
  isConnected(): boolean {
    return this.api !== null && this.api.isConnected;
  }
}

// Usage example
export async function exampleUsage() {
  const client = new PolkadotClient();
  
  try {
    // Connect to local chain
    await client.connect('ws://127.0.0.1:9944');
    
    // Get API instance
    const api = client.getApi();
    
    // Example zkLogin account
    const exampleAccount: ZkLoginAccount = {
      address: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY',
      jwt: 'eyJhbGciOiJSUzI1NiIsImtpZCI6IjEyMzQ1Njc4OTAiLCJ0eXAiOiJKV1QifQ.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
      proof: { 
        proof: "0x1234567890abcdef...",
        publicInputs: ["0x..."]
      },
      ephPrivateKey: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
      epoch: 12345
    };
    
    // Example transaction
    const tx = {
      address: exampleAccount.address,
      method: api.tx.balances.transferKeepAlive(
        '5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty',
        1000000000
      )
    };
    
    // Complete transaction flow: sign + submit
    const result = await client.completeZkLoginTransaction(exampleAccount, tx);
    console.log('Transaction result:', result);
    
  } catch (error) {
    console.error('Operation failed:', error);
  } finally {
    // Disconnect
    await client.disconnect();
  }
}

// If running this file directly, execute example
if (import.meta.url === `file://${process.argv[1]}`) {
  exampleUsage();
}
