import { groth16 } from "snarkjs";
import * as fs from "fs";
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export async function generateProof(witness: any): Promise<{ proof: any, publicSignals: any }> {
    try {
        console.log('🔄 Generating proof...');
        
        // 读取 zkey 文件
        const zkeyPath = join(__dirname, 'zkLogin-main.zkey');
        console.log('📁 Using zkey file path:', zkeyPath);
        const zkey = fs.readFileSync(zkeyPath);
        
        // 读取 witness.wtns 文件
        const witnessPath = join(__dirname, '..', 'witness.wtns');
        console.log('📁 Using witness file path:', witnessPath);
        const witnessData = fs.readFileSync(witnessPath);
        
        // 调用 groth16.prove 生成 proof 和 public signals
        const { proof, publicSignals } = await groth16.prove(zkey, witnessData);
        console.log('✅ Proof generated successfully');
        
        // 将生成的 proof 和 public signals 写入 JSON 文件
        const proofPath = join(__dirname, '..', 'proof.json');
        const publicPath = join(__dirname, '..', 'public.json');
        
        fs.writeFileSync(proofPath, JSON.stringify(proof, null, 2));
        fs.writeFileSync(publicPath, JSON.stringify(publicSignals, null, 2));
        
        console.log('📁 Proof saved to:', proofPath);
        console.log('📁 Public signals saved to:', publicPath);
        
        return { proof, publicSignals };
    } catch (error) {
        console.error('❌ Error generating proof:', error);
        throw error;
    }
}
