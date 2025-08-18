import { groth16 } from "snarkjs";
import * as fs from "fs";
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export async function generateProof(witness: any): Promise<{ proof: any, publicSignals: any }> {
    try {
        console.log('🔄 Generating proof...');
        
        // 读取 zkey 文件 - 需要使用正确的二进制 zkey 文件
        const zkeyPath = join(__dirname, '..', 'zkLogin.zkey'); // 修改为项目根目录
        console.log('📁 Using zkey file path:', zkeyPath);
        
        // 检查 zkey 文件是否存在且为二进制格式
        if (!fs.existsSync(zkeyPath)) {
            throw new Error(`zkey file not found at ${zkeyPath}. Please generate or download the correct zkey file.`);
        }
        
        // 读取 witness.wtns 文件
        const witnessPath = join(__dirname, '..', 'witness.wtns');
        console.log('📁 Using witness file path:', witnessPath);
        
        // 调用 groth16.prove 生成 proof 和 public signals
        // 直接传入文件路径而不是读取文件内容
        const { proof, publicSignals } = await groth16.prove(zkeyPath, witnessPath);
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
