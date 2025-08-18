import { Ed25519Keypair } from "@mysten/sui.js/keypairs/ed25519";
import { getExtendedEphemeralPublicKey } from "@mysten/zklogin";
import { generateZKInput } from "./utils/convert.js";

export async function generate_zk_input(
  ephemeral_keyPair: Ed25519Keypair,
  jwt_token: string,
  user_salt: string,
  max_epoch: string,
  randomness: string
): Promise<{zkInput: any, zkAddress: string, suiFields: any}> {
  // handle the extendEphemeralPublic in function `generateZKInput`
  // const extendedEphemeralPublicKey = getExtendedEphemeralPublicKey(
  //   ephemeral_keyPair.getPublicKey() as any
  // );

  const keyStr = ephemeral_keyPair?.getPublicKey().toBase64();

  const inputParameters = {
    jwt: jwt_token,
    salt: user_salt,
    keyStr: keyStr,
    epoch: max_epoch,
    randomness: randomness,
  };

  // convert bytes/string to bigint
  let zkInput = (await generateZKInput(inputParameters)).inputs;
  let zkAddress = (await generateZKInput(inputParameters)).zkAddress;
  console.log((await generateZKInput(inputParameters)).suiFields);
  
  // Return the zkInput instead of writing to file
  const result = await generateZKInput(inputParameters);
  return {zkInput: result.inputs, zkAddress: result.zkAddress, suiFields: result.suiFields};
}

