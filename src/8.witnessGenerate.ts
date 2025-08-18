import { wtns } from "snarkjs";
import * as fs from "fs";
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export async function generateWitness(inputJson: any): Promise<any> {
    try {
        console.log('🔄 Generating witness...');
        
        // 将输入数据写入 input.json 文件
        const inputPath = join(__dirname, '..', 'circuits', 'input.json');
        fs.writeFileSync(inputPath, JSON.stringify(inputJson, null, 2));
        console.log('📁 Input data written to:', inputPath);
        
        // zkLogin_js folder is in src/ directory
        const wasmPath = join(__dirname, 'zkLogin_js', 'zkLogin.wasm');
        console.log('📁 Using WASM file path:', wasmPath);
        
        // 生成 witness.wtns 文件
        const witness = await wtns.calculate(inputJson, wasmPath, "witness.wtns");
        console.log('✅ Witness generated successfully');
        
        return witness;
    } catch (error) {
        console.error('❌ Error generating witness:', error);
        throw error;
    }
}
