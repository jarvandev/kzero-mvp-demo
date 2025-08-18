import type { Bytes, Compact, Enum, Null, Option, Result, Struct, Text, U8aFixed, Vec, bool, u128, u32, u64, u8 } from '@polkadot/types-codec';
import { U256 } from '@polkadot/types-codec';

// Re-export types from @polkadot/types-codec
export { U256, u8, u64, u128, u32, Bytes, Vec, bool };

// TypeScript types for KZero Substrate chain
// Generated based on Rust code analysis

// Basic Substrate types
export type AccountId = string;
export type BlockNumber = number;
export type Moment = u64; // equivalent to u64 in your runtime (from pallet_timestamp)
export type Hash = string;

// U256 type (equivalent to sp_core::U256)
// 在 KZero 链上，U256 实际上是 u128 类型

// 注意：u8, u32, u64, u128, Vec, Bytes, U8aFixed 等类型已从 @polkadot/types-codec 导入

// BigNumber type (equivalent to BoundedVec<u8, ConstUint<256>> in Rust)
export type BigNumber = Bytes; // Bytes is equivalent to U8aFixed in Polkadot.js

// JwkProvider enum (equivalent to JwkProvider in Rust)
export enum PrimitiveZkloginJwkProvider {
  Google = "Google",
  Twitch = "Twitch", 
  Facebook = "Facebook",
  Kakao = "Kakao",
  Apple = "Apple",
  Slack = "Slack",
  Github = "Github"
}

// Jwk type (equivalent to Jwk from jsonwebtoken crate)
export interface Jwk {
  readonly kty: string;
  readonly kid: string;
  readonly use?: string;
  readonly alg?: string;
  readonly n?: string;
  readonly e?: string;
  readonly x?: string;
  readonly y?: string;
  readonly crv?: string;
  readonly x5c?: string[];
  readonly x5t?: string;
  readonly x5t256?: string;
}

// JwkProvider and Kid types (equivalent to JwkProvider and Kid in Rust)
export interface ZkloginSupportJwkJwkProvider {
  readonly provider: PrimitiveZkloginJwkProvider;
  readonly kid: Bytes; // Kid is Vec<u8> in Rust, so it should be Bytes
}

// CircomG1 type (equivalent to CircomG1 = [BigNumber; 3] in Rust)
// BigNumber is Bytes (BoundedVec<u8, ConstUint<256>>), so this is [Bytes, Bytes, Bytes]
export type CircomG1 = [BigNumber, BigNumber, BigNumber];

// CircomG2 type (equivalent to CircomG2 = [[BigNumber; 2]; 3] in Rust)  
// BigNumber is Bytes (BoundedVec<u8, ConstUint<256>>), so this is [[Bytes, Bytes], [Bytes, Bytes], [Bytes, Bytes]]
export type CircomG2 = [[BigNumber, BigNumber], [BigNumber, BigNumber], [BigNumber, BigNumber]];

// ZkLoginProof type (equivalent to ZkLoginProof in Rust)
// All proof points are now Bytes (BoundedVec<u8, ConstUint<256>>) instead of strings
export interface PrimitiveZkloginZkInputZkLoginProof extends Struct {
  readonly a: Vec<Bytes>;
  readonly b: Vec<Vec<Bytes>>;
  readonly c: Vec<Bytes>;
}

// Claim type (equivalent to Claim in Rust)
export interface PrimitiveZkloginZkInputClaim {
  readonly value: U256;         // U256 type (from @polkadot/types-codec)
  readonly indexMod4: u8;       // u8 type
}

// ZkLoginInputs type (equivalent to ZkLoginInputs in Rust)
export interface PrimitiveZkloginZkInputZkLoginInputs {
  readonly proofPoints: PrimitiveZkloginZkInputZkLoginProof;
  readonly issBase64Details: PrimitiveZkloginZkInputClaim;
  readonly header: U256;        // U256 type (from @polkadot/types-codec)
}

// EphPubKey type (equivalent to EphPubKey = [u8; 32] in Rust)
export type EphPubKey = Uint8Array; // 32 bytes

// ZkMaterial type (equivalent to ZkMaterial<Moment> in Rust)
export interface ZkloginSupportZkMaterial {
  readonly source: ZkloginSupportJwkJwkProvider;
  readonly inputs: PrimitiveZkloginZkInputZkLoginInputs;
  readonly ephkeyExpireAt: Moment;     // Moment type (equivalent to u64)
  readonly ephPubkey: EphPubKey;       // EphPubKey type (32 bytes)
}

// ZkMaterialV1 type (equivalent to ZkMaterialV1<Moment> in Rust)
export interface PrimitiveZkloginZkMaterialV1 {
  readonly provider: PrimitiveZkloginJwkProvider;
  readonly kid: Bytes; // Kid is Vec<u8> in Rust, so it should be Bytes
  readonly inputs: PrimitiveZkloginZkInputZkLoginInputs;
  readonly ephkeyExpireAt: Moment;     // Moment type (equivalent to u64)
}

// VersionedZkMaterial type (equivalent to VersionedZkMaterial<Moment> in Rust)
export interface PrimitiveZkloginVersionedZkMaterial {
  readonly V1: PrimitiveZkloginZkMaterialV1;
}

// Runtime call types
export interface RuntimeCall {
  readonly [key: string]: any;
}

// Extrinsic types
export interface UncheckedExtrinsic {
  readonly [key: string]: any;
}

export interface InnerUncheckedExtrinsic {
  readonly [key: string]: any;
}

// Event types
export interface RuntimeEvent {
  readonly [key: string]: any;
}

// Storage types
export interface StorageValue<T> {
  readonly value: T;
}

export interface StorageMap<K, V> {
  readonly [key: string]: V;
}

export interface StorageDoubleMap<K1, K2, V> {
  readonly [key1: string]: StorageMap<K2, V>;
}

// Pallet specific types
export interface ZkLoginPallet {
  readonly keys: StorageValue<Vec<Bytes>>;
  readonly jwks: StorageDoubleMap<PrimitiveZkloginJwkProvider, string, Jwk>;
}

// Runtime configuration
export interface RuntimeConfig {
  readonly zkLogin: {
    readonly maxKeys: u32;
  };
}

// Transaction types
export interface TransactionSource {
  readonly [key: string]: any;
}

export interface TransactionValidity {
  readonly [key: string]: any;
}

// Weight types
export interface Weight {
  readonly refTime: u64;
  readonly proofSize: u64;
}

// Dispatch types
export interface DispatchInfo {
  readonly weight: Weight;
  readonly class: DispatchClass;
  readonly paysFee: Pays;
}

export enum DispatchClass {
  Normal = "Normal",
  Operational = "Operational",
  Mandatory = "Mandatory"
}

export enum Pays {
  Yes = "Yes",
  No = "No"
}

// Error types
export interface DispatchError {
  readonly [key: string]: any;
}

export interface DispatchResult {
  readonly isOk: boolean;
  readonly error?: DispatchError;
}

// Origin types
export interface Origin {
  readonly [key: string]: any;
}

// Lookup types
export interface AccountIdLookup {
  readonly [key: string]: any;
}

// Executive types
export interface Executive {
  readonly [key: string]: any;
}

// Block types
export interface Block {
  readonly header: Header;
  readonly extrinsics: any[]; // 简化为 any[] 避免类型约束问题
}

export interface Header {
  readonly parentHash: Hash;
  readonly number: BlockNumber;
  readonly stateRoot: Hash;
  readonly extrinsicsRoot: Hash;
  readonly digest: Digest;
}

export interface Digest {
  readonly logs: any[]; // 简化为 any[] 避免类型约束问题
}

export interface DigestItem {
  readonly [key: string]: any;
}

// API types
export interface RuntimeApi {
  readonly [key: string]: any;
}

// Metadata types
export interface Metadata {
  readonly [key: string]: any;
}

// Version types
export interface RuntimeVersion {
  readonly specName: string;
  readonly implName: string;
  readonly authoringVersion: u32;
  readonly specVersion: u32;
  readonly implVersion: u32;
  readonly apis: any[]; // 简化为 any[] 避免类型约束问题
  readonly transactionVersion: u32;
  readonly stateVersion: u8;
} 