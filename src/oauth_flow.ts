import express from 'express';
import open from 'open';
import { generate_nonce, generate_randomness, generate_max_epoch } from './2.generate_nonce.js';
import { generate_ephemeral_key } from './1.generate_ephemeral_key.js';
import { send_to_google } from './3. google_jwt_sign.js';

const app = express();
const PORT = 5173;

// 全局变量存储私钥
let globalPrivateKey: string | null = null;

export async function startOAuthFlow(): Promise<void> {
  try {
    // 生成必要的参数
    const randomness = generate_randomness();
    const maxEpoch = await generate_max_epoch();
    
    // 生成一个随机的私钥用于演示（如果还没有生成的话）
    if (!globalPrivateKey) {
      const privateKey = new Uint8Array(32);
      crypto.getRandomValues(privateKey);
      
      // 将私钥转换为十六进制字符串，方便存储和传输
      globalPrivateKey = Array.from(privateKey).map(byte => byte.toString(16).padStart(2, '0')).join('');
      console.log('🔑 新私钥已生成');
    } else {
      console.log('🔑 使用已存在的私钥');
    }
    
    // 将十六进制字符串转换回Uint8Array用于生成ephemeral keypair
    const privateKeyBytes = new Uint8Array(globalPrivateKey.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));
    const ephemeralKeypair = generate_ephemeral_key(privateKeyBytes);
    const nonce = generate_nonce(ephemeralKeypair, randomness, maxEpoch);
    
    // 生成Google OAuth URL
    const authUrl = send_to_google(nonce);
    
    console.log('🚀 启动OAuth流程...');
    console.log('📋 生成的参数:');
    console.log(`   - Randomness: ${randomness}`);
    console.log(`   - Max Epoch: ${maxEpoch}`);
    console.log(`   - Nonce: ${nonce}`);
    console.log(`   - Private Key: ${globalPrivateKey}`);
    console.log(`   - Auth URL: ${authUrl}`);
    
    // 设置获取privateKey的路由
    app.get('/api/private-key', (req, res) => {
      res.json({
        success: true,
        privateKey: globalPrivateKey,
        message: 'Private key retrieved successfully'
      });
    });
    
    // 设置根路径，用于接收OAuth回调
    app.get('/', (req, res) => {
      res.send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>OAuth Callback</title>
        </head>
        <body>
          <h1>正在处理OAuth回调...</h1>
          <div id="status">等待中...</div>
          <script>
            // 获取URL fragment中的id_token
            const hash = window.location.hash;
            if (hash && hash.includes('id_token=')) {
              const idToken = hash.split('id_token=')[1].split('&')[0];
              console.log('🔑 ID Token获取成功:', idToken);
              document.getElementById('status').innerHTML = '获取到ID Token，正在处理...';
              
              // 将token发送到我们的服务器
              fetch('/callback?token=' + encodeURIComponent(idToken))
                .then(response => response.text())
                .then(data => {
                  document.getElementById('status').innerHTML = '处理完成！';
                  console.log('Token已发送到服务器');
                })
                .catch(error => {
                  document.getElementById('status').innerHTML = '处理失败: ' + error.message;
                  console.error('Error:', error);
                });
            } else {
              console.log('❌ ID Token not found, showing manual input option');
              showManualInput();
            }
            
            function showManualInput() {
              document.getElementById('status').innerHTML = \`
                <div style="text-align: left; max-width: 400px; margin: 0 auto;">
                  <h3 style="color: #ff9800;">❌ 无法自动获取ID Token</h3>
                  <p>请手动输入ID Token:</p>
                  <textarea id="manualToken" placeholder="请粘贴完整的ID Token..." 
                           style="width: 100%; height: 100px; margin: 10px 0; padding: 8px; font-family: monospace; font-size: 12px;"></textarea>
                  <br>
                  <button onclick="submitManualToken()" 
                          style="background: #4CAF50; color: white; border: none; padding: 10px 20px; cursor: pointer; margin-right: 10px;">
                    提交Token
                  </button>
                  <button onclick="window.close()" 
                          style="background: #f44336; color: white; border: none; padding: 10px 20px; cursor: pointer;">
                    关闭窗口
                  </button>
                  <div id="manualStatus" style="margin-top: 10px; font-size: 14px;"></div>
                </div>
              \`;
            }
            
            function submitManualToken() {
              const tokenInput = document.getElementById('manualToken');
              const statusEl = document.getElementById('manualStatus');
              const token = tokenInput.value.trim();
              
              if (!token) {
                statusEl.innerHTML = '<span style="color: red;">请输入ID Token</span>';
                return;
              }
              
              console.log('🔑 Manual ID Token submitted:', token);
              statusEl.innerHTML = '<span style="color: green;">正在发送Token...</span>';
              
              // 将token发送到我们的服务器
              fetch('/callback?token=' + encodeURIComponent(token))
                .then(response => response.text())
                .then(data => {
                  statusEl.innerHTML = '<span style="color: green;">处理完成！</span>';
                  console.log('Manual Token已发送到服务器');
                })
                .catch(error => {
                  statusEl.innerHTML = '<span style="color: red;">处理失败: ' + error.message + '</span>';
                  console.error('Error:', error);
                });
            }
            
            // Make submitManualToken available globally
            window.submitManualToken = submitManualToken;
          </script>
        </body>
        </html>
      `);
    });

    // 设置回调路由
    app.get('/callback', (req, res) => {
      const { token, error } = req.query;
      
      if (error) {
        console.log('❌ OAuth错误:', error);
        res.send(`
          <html>
            <body>
              <h1>登录失败</h1>
              <p>错误: ${error}</p>
              <script>setTimeout(() => window.close(), 3000);</script>
            </body>
          </html>
        `);
      } else if (token) {
        console.log('✅ OAuth登录成功!');
        console.log('🔑 ID Token:', token);
        console.log('📝 回调URL:', req.url);
        console.log('🌐 完整回调地址:', `${req.protocol}://${req.get('host')}${req.url}`);
        
        res.send(`
          <html>
            <body>
              <h1>登录成功!</h1>
              <p>ID Token已获取，请查看终端输出</p>
              <p>此窗口将在3秒后自动关闭</p>
              <script>setTimeout(() => window.close(), 3000);</script>
            </body>
          </html>
        `);
        
        // 延迟关闭服务器
        setTimeout(() => {
          console.log('🔄 关闭OAuth服务器...');
          process.exit(0);
        }, 5000);
      } else {
        console.log('⚠️  未知的回调参数:', req.query);
        res.send('未知的回调参数');
      }
    });
    
    // 启动服务器
    app.listen(PORT, () => {
      console.log(`🌐 OAuth回调服务器启动在端口 ${PORT}`);
      console.log(`🔗 回调地址: http://localhost:${PORT}/callback`);
      console.log(`🔑 私钥获取地址: http://localhost:${PORT}/api/private-key`);
      console.log('🚪 正在打开浏览器...');
      
      // 自动打开浏览器
      open(authUrl).catch(err => {
        console.log('❌ 无法自动打开浏览器:', err.message);
        console.log('📋 请手动复制以下URL到浏览器:');
        console.log(authUrl);
      });
    });
    
  } catch (error) {
    console.error('❌ OAuth流程启动失败:', error);
    process.exit(1);
  }
}

// 如果直接运行此文件
if (import.meta.url === `file://${process.argv[1]}`) {
  startOAuthFlow();
} 