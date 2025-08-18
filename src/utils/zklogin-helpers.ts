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
  BigNumber,
} from '../types.js';

import { Bytes } from '@polkadot/types-codec';
import { ApiPromise } from '@polkadot/api';

// 将十进制字符串转换为 U256 类型 (在 KZero 链上，U256 实际上是 u128 字符串)
export function stringToU256(api: ApiPromise, decimalString: string): U256 {
  const bigIntValue = BigInt(decimalString);
  return api.createType('U256', bigIntValue.toString());
}

// 将 U256 转换为十六进制字符串
export function u256ToHex(u256: U256): string {
  const bigIntValue = BigInt(u256.toString());
  return `0x${bigIntValue.toString(16)}`;
}

// 将十进制字符串转换为 BigNumber (Bytes 类型，即十六进制字符串)
export function stringToBigNumber(api: ApiPromise, decimalString: string): BigNumber {
  const bigIntValue = BigInt(decimalString);
  return api.createType('Bytes', `0x${bigIntValue.toString(16)}`);
}

// 将 proof 数据转换为正确的格式
export function convertProofToProofPoints(api: ApiPromise, proof: any): PrimitiveZkloginZkInputZkLoginProof {
  // 转换 pi_a (G1 点)
  const a: [BigNumber, BigNumber, BigNumber] = [
    stringToBigNumber(api, proof.pi_a[0]),
    stringToBigNumber(api, proof.pi_a[1]),
    stringToBigNumber(api, proof.pi_a[2])
  ];
  
  // 转换 pi_b (G2 点)
  const b: [[BigNumber, BigNumber], [BigNumber, BigNumber], [BigNumber, BigNumber]] = [
    [stringToBigNumber(api, proof.pi_b[0][0]), stringToBigNumber(api, proof.pi_b[0][1])],
    [stringToBigNumber(api, proof.pi_b[1][0]), stringToBigNumber(api, proof.pi_b[1][1])],
    [stringToBigNumber(api, proof.pi_b[2][0]), stringToBigNumber(api, proof.pi_b[2][1])]
  ];
  
  // 转换 pi_c (G1 点)
  const c: [BigNumber, BigNumber, BigNumber] = [
    stringToBigNumber(api, proof.pi_c[0]),
    stringToBigNumber(api, proof.pi_c[1]),
    stringToBigNumber(api, proof.pi_c[2])
  ];
  
  return { a, b, c };
}

// 创建 JwkProvider 对象
export function createJwkProvider(providerType: 'Google' | 'Twitch' | 'Facebook' | 'Kakao' | 'Apple' | 'Slack'): ZkloginSupportJwkJwkProvider {
  return {
    provider: PrimitiveZkloginJwkProvider[providerType],
    kid: "default-kid" as Bytes // 这个会在后面被替换
  };
}

// 创建 Claim 对象
export function createClaim(api: ApiPromise, value: string, indexMod4: number): PrimitiveZkloginZkInputClaim {
  return {
    value: stringToU256(api, value),
    indexMod4: api.createType('u8', indexMod4)
  };
}

// 创建 ZkLoginInputs 对象
export function createZkLoginInputs(
  api: ApiPromise,
  proof: any,
  issValue: string,
  issIndexMod4: number,
  headerValue: string
): PrimitiveZkloginZkInputZkLoginInputs {
  console.log("proof 22is ", proof);
  return {
    proofPoints: proof,
    issBase64Details: createClaim(api, issValue, issIndexMod4),
    header: stringToU256(api, headerValue)
  };
}

// 创建完整的 ZkMaterial 对象
export function createZkMaterial(
  api: ApiPromise,
  provider: 'Google' | 'Twitch' | 'Facebook' | 'Kakao' | 'Apple' | 'Slack',
  kid: Bytes,
  proof: any,
  issValue: string,
  issIndexMod4: number,
  headerValue: string,
  ephkeyExpireAt: number,
  ephPubkey: Uint8Array
): PrimitiveZkloginZkMaterialV1 {
  const inputs = createZkLoginInputs(api, proof, issValue, issIndexMod4, headerValue);
  
  return {
    provider: PrimitiveZkloginJwkProvider[provider],
    kid: kid,
    inputs,
    ephkeyExpireAt: api.createType('u64', ephkeyExpireAt)
  };
}

// 从 JWT header 中提取 kid
export function extractKidFromJwt(jwt: string): Bytes {
  try {
    const jwtParts = jwt.split(".");
    if (jwtParts.length < 1) {
      throw new Error("Invalid JWT token format");
    }
    
    const jwtHeader = jwtParts[0];
    if (!jwtHeader) {
      console.log("🔍 error: Invalid JWT token format");
      return "default-kid";
    }
    const decodedHeader = atob(jwtHeader);
    const headerObj = JSON.parse(decodedHeader);
    const kid = "0x" + headerObj.kid;
    console.log("🔍 headerObj.kid:", headerObj.kid);
    console.log("concat kid", kid);

    return kid || "default-kid";
  } catch (error) {
    console.error("Error parsing JWT header:", error);
    return "default-kid";
  }
}

// 验证 ZkMaterial 的有效性
export function validateZkMaterial(material: ZkloginSupportZkMaterial): boolean {
  // 检查 ephemeral key 是否过期
  const now = Date.now();
  if (material.ephkeyExpireAt <= now) {
    return false;
  }

  // 检查 ephemeral public key 是否为 32 字节
  if (material.ephPubkey.length !== 32) {
    return false;
  }

  // 检查 provider 是否有效
  if (!Object.values(PrimitiveZkloginJwkProvider).includes(material.source.provider)) {
    return false;
  }

  return true;
}

// 将 Uint8Array 转换为十六进制字符串
export function uint8ArrayToHex(bytes: Uint8Array): string {
  return '0x' + Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

// 将十六进制字符串转换为 Uint8Array
export function hexToUint8Array(hex: string): Uint8Array {
  const cleanHex = hex.replace('0x', '');
  const bytes = new Uint8Array(cleanHex.length / 2);
  
  for (let i = 0; i < cleanHex.length; i += 2) {
    bytes[i / 2] = parseInt(cleanHex.slice(i, i + 2), 16);
  }
  
  return bytes;
} 