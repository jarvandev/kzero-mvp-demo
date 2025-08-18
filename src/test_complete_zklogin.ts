import { PolkadotClient, ZkLoginAccount } from './10.polkadot.js';

async function testCompleteZkLogin() {
  const client = new PolkadotClient();
  
  try {
    console.log('🚀 Starting complete zkLogin transaction test...');
    
    // Connect to local chain
    await client.connect('ws://127.0.0.1:9944');
    
    // Get API instance
    const api = client.getApi();
    console.log('✅ API obtained successfully');
    
    // Example zkLogin account (you need to provide real data)
    const exampleAccount: ZkLoginAccount = {
      address: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY',
      jwt: 'eyJhbGciOiJSUzI1NiIsImtpZCI6IjEyMzQ1Njc4OTAiLCJ0eXAiOiJKV1QifQ.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
      proof: { 
        proof: "0x1234567890abcdef...",
        publicInputs: ["0x..."]
      },
      ephPrivateKey: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
      epoch: 12345
    };
    
    console.log('\n💰 Testing complete zkLogin transaction flow...');
    
    // Create a simple transfer call
    const tx = {
      address: exampleAccount.address,
      method: api.tx.balances.transferKeepAlive(
        '5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty',
        1000000000 // 1 UNIT
      )
    };
    
    console.log('Created transfer call:', tx.method.method.toHuman());
    
    // Complete transaction flow: sign + submit
    console.log('\n📤 Starting complete zkLogin transaction flow...');
    const result = await client.completeZkLoginTransaction(exampleAccount, tx);
    
    console.log('\n📊 zkLogin Transaction Result:');
    console.log(`   Status: ${result.result}`);
    if (result.blockHash) {
      console.log(`   Block Hash: ${result.blockHash}`);
    }
    if (result.error) {
      console.log(`   Error: ${result.error}`);
    }
    
    if (result.result === 'success') {
      console.log('✅ zkLogin transaction completed successfully!');
    } else {
      console.log('❌ zkLogin transaction failed');
    }
    
  } catch (error) {
    console.error('\n❌ Test failed:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('ECONNREFUSED')) {
        console.log('\n💡 Tip: Please ensure your local Polkadot chain is running on port 9944');
        console.log('   You can use the following command to start:');
        console.log('   polkadot --dev --ws-external --rpc-external');
      }
      
      if (error.message.includes('zkLogin')) {
        console.log('\n💡 Tip: Make sure your chain supports zkLogin pallet');
        console.log('   The chain needs to have the zkLogin module enabled');
      }
    }
  } finally {
    // Disconnect
    await client.disconnect();
  }
}

// Run test
testCompleteZkLogin(); 