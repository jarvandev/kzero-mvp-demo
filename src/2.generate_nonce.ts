import { Ed25519Keypair } from "@mysten/sui.js/keypairs/ed25519";
import { SuiClient } from "@mysten/sui.js/client";
import {
    generateNonce,
    generateRandomness,
  } from "@mysten/zklogin";
const FULLNODE_URL = "https://fullnode.devnet.sui.io";
const suiClient = new SuiClient({ url: FULLNODE_URL });


export function generate_nonce(
    ephemeral_keypair: Ed25519Keypair,
    randomness: string,
    max_epoch: string,
 ): string {
    console.log(`The randomness is: ${randomness}`);
    console.log(`The max_epoch is: ${max_epoch}`);
    const nonce = generateNonce(
        ephemeral_keypair.getPublicKey() as any,
        Number(max_epoch),
        randomness
      );
    console.log(`The nonce is: ${nonce}`);
    return nonce;
}

export function generate_randomness(): string {
    return generateRandomness().substring(0, 32);
}

export async function generate_max_epoch(): Promise<string> {
    const { epoch } = await suiClient.getLatestSuiSystemState();
    return  String(Number(epoch) + 10)
}








