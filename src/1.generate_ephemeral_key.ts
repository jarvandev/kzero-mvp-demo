import { Ed25519Keypair } from "@mysten/sui.js/keypairs/ed25519";


export function generate_ephemeral_key(
   privateKey: Uint8Array
): Ed25519Keypair {
      if (privateKey.length == 32) {
        const ephemeralKeyPair = Ed25519Keypair.fromSecretKey(
          privateKey
        );
        return ephemeralKeyPair
      } else {
        throw new Error("Invalid private key length");
      }
}

