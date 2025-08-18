import { generate_max_epoch, generate_nonce, generate_randomness } from './2.generate_nonce'
import { generate_ephemeral_key } from './1.generate_ephemeral_key';
import { send_to_google } from './3. google_jwt_sign'; 
import { parse_jwt_token } from './4.parse_jwt_token';
import { generate_user_zk_address_and_get_faucet } from './6.generate_user_zk_address'
import { generate_zk_input } from './7.generate_zk_proof'
import { Ed25519Keypair } from "@mysten/sui.js/keypairs/ed25519";
import { bnToHex, stringToU8a, u8aToBn } from "@polkadot/util";
import { encodeAddress } from "@polkadot/keyring";
import './type/src/index.js'
import { ApiPromise } from '@polkadot/api';

const privateKey = new Uint8Array([
    251, 112, 167,  63, 195,   4, 26, 202,
     18,  45, 182, 138,  84, 202, 34,  15,
    209, 217,  76, 114, 180,  67, 72, 157,
    104, 241, 172, 212, 122,  18, 74,  54
  ]);
const ephemeral_keypair = generate_ephemeral_key(privateKey);
const randomness = '29229108527107981601948220068988';
const max_epoch = '1';
const USER_SALT = '25299916604528864863320632865981';

function login() {
    const nonce = generate_nonce(
        ephemeral_keypair,
        randomness,
        max_epoch
    ); 
    const googleAuthURL = send_to_google(nonce);
    console.log(`The URL is: ${googleAuthURL}`);

    const api = new ApiPromise({
        provider: new WsProvider('wss://rpc.devnet.sui.io'),
    });

    api.isReady.then(() => {
        console.log("API is ready");
    });
    api.tx.zkLogin.submitZkloginUnsigned(
        '5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty',
        1000000000 // 1 UNIT
    )
}


login();