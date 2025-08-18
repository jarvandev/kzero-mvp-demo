import { generate_max_epoch, generate_nonce, generate_randomness } from './2.generate_nonce'
import { generate_ephemeral_key } from './1.generate_ephemeral_key';
import { send_to_google } from './3. google_jwt_sign'; 
import { parse_jwt_token } from './4.parse_jwt_token';
import { generate_user_zk_address_and_get_faucet } from './6.generate_user_zk_address'
import { generate_zk_input } from './7.generate_zk_proof'
import { Ed25519Keypair } from "@mysten/sui.js/keypairs/ed25519";
import { bnToHex, stringToU8a, u8aToBn } from "@polkadot/util";
import { encodeAddress } from "@polkadot/keyring";


export async function get_zk_address(addressSeed: any){
    const address = encodeAddress(bnToHex(BigInt(addressSeed)));
    return address;
}
