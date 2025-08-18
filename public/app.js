// Global variables to store generated parameters
let generatedParams = null;

// Global variable to store zkInput data
let currentZkInput = null;

let currentPrivateKey = null;
let zkAddress = null;
let currentZkAddress = null;
let currentSuiFields = null;
// Generate random parameters
async function generateRandomParams() {
    console.log('🔍 Debug: generateRandomParams called');
    
    const generateBtn = document.getElementById('generateBtn');
    const randomResult = document.getElementById('randomResult');
    const loginBtn = document.getElementById('loginBtn');
    
    console.log('🔍 Debug: generateBtn =', generateBtn);
    console.log('🔍 Debug: randomResult =', randomResult);
    console.log('🔍 Debug: loginBtn =', loginBtn);
    
    try {
        // Show loading state
        generateBtn.innerHTML = '<span class="loading"></span>Generating...';
        generateBtn.disabled = true;
        
        // Try to generate random parameters, retry up to 3 times
        let params = null;
        let lastError = null;
        
        for (let attempt = 1; attempt <= 3; attempt++) {
            try {
                console.log(`🔄 Attempt ${attempt} to generate random parameters...`);
                params = await generateRandomParamsFromServer();
                console.log('✅ Debug: Parameters received from server:', params);
                break; // Success, exit loop
            } catch (error) {
                lastError = error;
                console.log(`❌ Attempt ${attempt} failed:`, error.message);
                
                if (attempt < 3) {
                    // Wait 1 second before retry
                    await new Promise(resolve => setTimeout(resolve, 1000));
                }
            }
        }
        
        if (!params) {
            throw lastError || new Error('All retries failed');
        }
        
        // Store parameters
        generatedParams = params;
        console.log('✅ Debug: generatedParams variable set to:', generatedParams);
        
        currentPrivateKey = params.privateKey;
        // Display results
        randomResult.style.display = 'block';
        randomResult.innerHTML = `
            <div class="result-card">
                <div class="result-header">
                    <div class="result-icon">🎲</div>
                    <h3 class="result-title">Random Parameters Generated</h3>
                    <div class="result-time">${new Date().toLocaleString()}</div>
                </div>
                <div class="result-content">
                    <div class="result-item">
                        <div class="result-item-icon">🔑</div>
                        <div class="result-item-content">
                            <div class="result-item-label">Randomness</div>
                            <div class="result-item-value long">${params.randomness}</div>
                        </div>
                    </div>
                    <div class="result-item">
                        <div class="result-item-icon">🔑</div>
                        <div class="result-item-content">
                            <div class="result-item-label">User Salt</div>
                            <div class="result-item-value long">${params.usersalt}</div>
                        </div>
                    </div>
                    <div class="result-item">
                        <div class="result-item-icon">⏰</div>
                        <div class="result-item-content">
                            <div class="result-item-label">Max Epoch</div>
                            <div class="result-item-value">${params.maxEpoch}</div>
                        </div>
                    </div>
                    <div class="result-item">
                        <div class="result-item-icon">🎯</div>
                        <div class="result-item-content">
                            <div class="result-item-label">Nonce</div>
                            <div class="result-item-value long">${params.nonce}</div>
                        </div>
                    </div>
                    <div class="result-item">
                        <div class="result-item-icon">🔗</div>
                        <div class="result-item-content">
                            <div class="result-item-label">Auth URL</div>
                            <div class="result-item-value long">${params.authUrl}</div>
                        </div>
                    </div>
                    <div class="result-item">
                        <div class="result-item-icon">🔐</div>
                        <div class="result-item-content">
                            <div class="result-item-label">Private Key</div>
                            <div class="result-item-value long">${params.privateKey}</div>
                        </div>
                    </div>
                </div>
            </div>`;
        
        console.log('✅ Debug: randomResult element updated:');
        console.log('  - style.display =', randomResult.style.display);
        console.log('  - innerHTML contains success message =', randomResult.innerHTML.includes('Random Parameters Generated'));
        
        // Enable login button
        loginBtn.disabled = false;
        
        // Show success status
        showStatus('loginStatus', 'success', '✅ Random parameters generated successfully, you can start OAuth2 login!');
        
    } catch (error) {
        console.error('Failed to generate random parameters:', error);
        showStatus('loginStatus', 'error', '❌ Failed to generate random parameters: ' + error.message);
        randomResult.style.display = 'block';
        randomResult.innerHTML = `
            <div class="result-card">
                <div class="result-header">
                    <div class="result-icon">❌</div>
                    <h3 class="result-title">Generation Failed</h3>
                    <div class="result-time">${new Date().toLocaleString()}</div>
                </div>
                <div class="result-content">
                    <div class="result-item">
                        <div class="result-item-icon">⚠️</div>
                        <div class="result-item-content">
                            <div class="result-item-label">Error Details</div>
                            <div class="result-item-value">${error.message}</div>
                        </div>
                    </div>
                </div>
            </div>`;
    } finally {
        // Restore button state
        generateBtn.innerHTML = 'Generate Random Parameters';
        generateBtn.disabled = false;
    }
}

// Generate random parameters from server
async function generateRandomParamsFromServer() {
    try {
        console.log('🔄 Calling backend API to generate random parameters...');
        const response = await fetch('/api/generate-params', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('✅ Backend API returned data:', data);
        return data;
    } catch (error) {
        console.error('❌ Backend API call failed:', error);
        // No more mock data fallback, throw error directly
        throw new Error(`Backend API call failed: ${error.message}`);
    }
}

// Generate mock parameters (when backend API is unavailable)
function generateMockParams() {
    console.log('⚠️ Using mock parameters (for development testing only)');
    const randomness = Math.random().toString(36).substring(2, 34);
    const usersalt = Math.random().toString(36).substring(2, 34);
    const maxEpoch = Math.floor(Math.random() * 100) + 1;
    const nonce = Math.random().toString(36).substring(2, 20);
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=560629365517-mt9j9arflcgi35i8hpoptr66qgo1lmfm.apps.googleusercontent.com&redirect_uri=http%3A%2F%2Flocalhost%3A5173%2F&response_type=id_token&scope=openid&nonce=${nonce}`;
    
    return {
        randomness,
        usersalt,
        maxEpoch,
        nonce,
        authUrl
    };
}

// Calculate zkAddress using zk_input
async function get_zk_address() {
   return currentZkAddress
}

// Generate zkinput using JWT and other parameters
async function generate_zkinput(jwt_token, user_salt, max_epoch, randomness) {
    try {
        console.log('🔄 Calling backend to generate zkinput...');
        console.log('JWT Token:', jwt_token);
        console.log('User Salt:', user_salt);
        console.log('Max Epoch:', max_epoch);
        console.log('Randomness:', randomness);
        
        const response = await fetch('/api/generate-zkinput', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                jwt_token: jwt_token,
                user_salt: user_salt,
                max_epoch: max_epoch,
                randomness: randomness
            })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('✅ Backend returned zkinput:', data);
        console.log("data.zkInput", data.zkInput)
        console.log("data.zkAddress", data.zkAddress)
        console.log("data.suiFields", data.suiFields)
        return {zkInput: data.zkInput, zkAddress: data.zkAddress, suiFields: data.suiFields};
        
    } catch (error) {
        console.error('❌ Failed to generate zkinput from backend:', error);
        throw error;
    }
}

// Generate zkProof using zkInput
async function generate_zkproof(zkInput) {
    try {
        console.log('🔄 Calling backend to generate zkProof...');
        console.log('zkInput:', zkInput);
        
        const response = await fetch('/api/generate-zkproof', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                zkInput: zkInput
            })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('✅ Backend returned zkProof:', data);
        return data;
        
    } catch (error) {
        console.error('❌ Failed to generate zkProof from backend:', error);
        throw error;
    }
}

// Generate zkProof button click handler
async function generateZkProof() {
    try {
        if (!currentZkInput) {
            showStatus('zkProofResult', 'error', '❌ Please generate zkInput first');
            return;
        }

        // Show progress bar with improved styling
        const progressContainer = document.getElementById('zkProofProgress');
        const progressFill = document.getElementById('zkProofProgressFill');
        const progressText = document.getElementById('zkProofProgressText');
        const progressStatus = document.getElementById('zkProofProgressStatus');
        
        progressContainer.style.display = 'block';
        progressFill.style.width = '0%';
        progressText.textContent = '0%';
        progressStatus.textContent = '🚀 Starting zkProof generation...';

        // Disable button during generation
        const generateZkProofBtn = document.getElementById('generateZkProofBtn');
        generateZkProofBtn.disabled = true;
        generateZkProofBtn.textContent = 'Generating...';

        // Smooth progress animation function
        const updateProgress = (targetPercent, status, delay = 0) => {
        setTimeout(() => {
                const currentPercent = parseInt(progressFill.style.width) || 0;
                const increment = targetPercent > currentPercent ? 1 : -1;
                
                const animate = () => {
                    let current = parseInt(progressFill.style.width) || 0;
                    if ((increment > 0 && current < targetPercent) || 
                        (increment < 0 && current > targetPercent)) {
                        current += increment;
                        progressFill.style.width = current + '%';
                        progressText.textContent = current + '%';
                        
                        if ((increment > 0 && current < targetPercent) || 
                            (increment < 0 && current > targetPercent)) {
                            requestAnimationFrame(animate);
                        }
                    }
                };
                
                animate();
                progressStatus.textContent = status;
            }, delay);
        };

        // Update progress with smooth animations
        updateProgress(15, '📋 Preparing zkInput data...', 1000);
        updateProgress(45, '⚙️ Generating witness...', 10000);
        updateProgress(85, '🔒 Generating zkProof...', 15000);

        // Use the stored zkInput data directly
        const zkInput = currentZkInput;
        
        // Simulate some processing time for better UX
        await new Promise(resolve => setTimeout(resolve, 2500));

        const result = await generate_zkproof(zkInput);
        
        // Debug: Log the result structure
        console.log('🔍 Debug: zkProof result structure:', result);
        console.log('🔍 Debug: result.proof exists:', !!result.proof);
        console.log('🔍 Debug: result.publicSignals exists:', !!result.publicSignals);
        console.log('🔍 Debug: result.witness exists:', !!result.witness);

        // Complete progress
        updateProgress(100, '✅ zkProof generated successfully!', 2800);

        // Hide progress bar after a delay
        setTimeout(() => {
            progressContainer.style.display = 'none';
        }, 3500);

        // Re-enable button
        generateZkProofBtn.disabled = false;
        generateZkProofBtn.textContent = 'Generate zkProof';

        // Display detailed zkProof result with proof content
        const zkProofResult = document.getElementById('zkProofResult');
        zkProofResult.style.display = 'block';
        
        // Format the proof result for better display
        let proofDisplay = `
            <div class="result-card">
                <div class="result-header">
                    <div class="result-icon">🔒</div>
                    <h3 class="result-title">zkProof Generated</h3>
                    <div class="result-time">${new Date().toLocaleString()}</div>
                </div>
                <div class="result-content">
                    <div class="result-item">
                        <div class="result-item-icon">📁</div>
                        <div class="result-item-content">
                            <div class="result-item-label">Generated Files</div>
                            <div class="result-item-value">
                                🔐 Witness: Generated and saved to witness.wtns<br>
                                🔒 Proof: Generated and saved to proof.json<br>
                                📊 Public Signals: Generated and saved to public.json
                            </div>
                        </div>
                    </div>`;
        
        // If we have proof data, display it
        if (result && result.proof && typeof result.proof === 'object' && !Array.isArray(result.proof)) {
            console.log("result is ", result);
            console.log("result.proof is ", result.proof);
            console.log("result.publicSignals is ", result.publicSignals);
            console.log("typeof result.proof is ", typeof result.proof);
            console.log("Array.isArray(result.proof) is ", Array.isArray(result.proof));
            console.log("typeof result.publicSignals is ", typeof result.publicSignals);
            console.log("Array.isArray(result.publicSignals) is ", Array.isArray(result.publicSignals));
            // If proof is an object (not array), display it directly
            proofDisplay += `
                    <div class="result-section">
                        <div class="result-section-title">
                            <span>🔐</span> Proof Details
                        </div>
                        <div class="result-section-content">
                            <div style="max-height: 300px; overflow-y: auto; font-family: 'Courier New', monospace; font-size: 11px; line-height: 1.3; background: #ffffff; padding: 12px; border-radius: 6px; border: 1px solid #dee2e6; white-space: pre-wrap; word-wrap: break-word; width: 100%; box-sizing: border-box;">
                                ${JSON.stringify(result.proof, null, 2)}
                            </div>
                        </div>
                    </div>`;
        } else if (result && result.proof) {
            console.log("✅ Proof fallback condition met - displaying proof data");
            // Show the raw proof data if it's not an object
            proofDisplay += `
                    <div class="result-section">
                        <div class="result-section-title">
                            <span>🔐</span> Proof Data
                        </div>
                        <div class="result-section-content">
                            <div style="max-height: 300px; overflow-y: auto; font-family: 'Courier New', monospace; font-size: 11px; line-height: 1.3; background: #ffffff; padding: 12px; border-radius: 6px; border: 1px solid #dee2e6; white-space: pre-wrap; word-wrap: break-word; width: 100%; box-sizing: border-box;">
                                ${JSON.stringify(result.proof, null, 2)}
                            </div>
                        </div>
                    </div>`;
        } else {
            console.log("❌ No proof data to display");
        }

        // If we have public signals, display them
        if (result && result.publicSignals && (Array.isArray(result.publicSignals) || typeof result.publicSignals === 'object')) {
            console.log("✅ PublicSignals condition met - displaying public signals");
            // If publicSignals is an array or object, display it directly
            proofDisplay += `
                    <div class="result-section">
                        <div class="result-section-title">
                            <span>📊</span> Public Signals
                        </div>
                        <div class="result-section-content">
                            <div style="max-height: 200px; overflow-y: auto; font-family: 'Courier New', monospace; font-size: 11px; line-height: 1.3; background: #ffffff; padding: 12px; border-radius: 6px; border: 1px solid #dee2e6; white-space: pre-wrap; word-wrap: break-word; width: 100%; box-sizing: border-box;">
                                ${JSON.stringify(result.publicSignals, null, 2)}
                            </div>
                        </div>
                    </div>`;
        } else {
            console.log("❌ No public signals to display");
        }

        // If we have witness info, display them
        if (result && result.witness) {
            proofDisplay += `
                    <div class="result-section">
                        <div class="result-section-title">
                            <span>🔍</span> Witness Information
                        </div>
                        <div class="result-section-content">
                            <div style="background: #ffffff; padding: 12px; border-radius: 6px; border: 1px solid #dee2e6; width: 100%; box-sizing: border-box;">
                                ${result.witness}
                            </div>
                        </div>
                    </div>`;
        }

        proofDisplay += `
                </div>
            </div>`;

        console.log("🔍 Final proofDisplay HTML length:", proofDisplay.length);
        console.log("🔍 Final proofDisplay HTML preview:", proofDisplay.substring(0, 500) + "...");
        console.log("🔍 zkProofResult element found:", !!zkProofResult);
        console.log("🔍 zkProofResult display style before:", zkProofResult.style.display);
        
        // TEST: Try to set a simple test content
        console.log("🧪 TEST: Setting simple test content...");
        
        // First, set the REAL proof content
        zkProofResult.innerHTML = proofDisplay;
        
        // Force the element to be visible and properly positioned
        zkProofResult.style.display = 'block';
        zkProofResult.style.position = 'relative';
        zkProofResult.style.zIndex = '1000';
        zkProofResult.style.backgroundColor = '#ffffff';
        zkProofResult.style.border = '2px solid #e9ecef';
        zkProofResult.style.borderRadius = '12px';
        zkProofResult.style.padding = '20px';
        zkProofResult.style.margin = '20px 0';
        zkProofResult.style.minHeight = '200px';
        
        // Scroll the element into view
        zkProofResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        
        // More debugging
        console.log("🔍 zkProofResult element:", zkProofResult);
        console.log("🔍 zkProofResult offsetTop:", zkProofResult.offsetTop);
        console.log("🔍 zkProofResult offsetLeft:", zkProofResult.offsetLeft);
        console.log("🔍 zkProofResult offsetWidth:", zkProofResult.offsetWidth);
        console.log("🔍 zkProofResult offsetHeight:", zkProofResult.offsetHeight);
        console.log("🔍 zkProofResult getBoundingClientRect:", zkProofResult.getBoundingClientRect());
        console.log("🔍 zkProofResult computed style:", window.getComputedStyle(zkProofResult));
        
        // Check if element is visible
        const rect = zkProofResult.getBoundingClientRect();
        console.log("🔍 Element visibility check:");
        console.log("  - rect.width:", rect.width);
        console.log("  - rect.height:", rect.height);
        console.log("  - rect.top:", rect.top);
        console.log("  - rect.left:", rect.left);
        console.log("  - rect.bottom:", rect.bottom);
        console.log("  - rect.right:", rect.right);
        
        // Show success status in a separate element, not in zkProofResult
        // showStatus('zkProofResult', 'success', '✅ zkProof generated successfully!');
        
        // Instead, show success message in the progress area
        const progressStatusElement = document.getElementById('zkProofProgressStatus');
        if (progressStatusElement) {
            progressStatusElement.textContent = '✅ zkProof generated successfully!';
            progressStatusElement.style.color = '#28a745';
        }
        
        // Fund section is already activated after zkInput generation
        
    } catch (error) {
        console.error('❌ Failed to generate zkProof:', error);
        
        // Hide progress bar on error
        document.getElementById('zkProofProgress').style.display = 'none';
        
        // Re-enable button on error
        const generateZkProofBtn = document.getElementById('generateZkProofBtn');
        generateZkProofBtn.disabled = false;
        generateZkProofBtn.textContent = 'Generate zkProof';
        
        // Show error in result area
        const zkProofResult = document.getElementById('zkProofResult');
        zkProofResult.style.display = 'block';
        zkProofResult.innerHTML = `
            <div class="result-card">
                <div class="result-header">
                    <div class="result-icon">❌</div>
                    <h3 class="result-title">zkProof Generation Failed</h3>
                    <div class="result-time">${new Date().toLocaleString()}</div>
                </div>
                <div class="result-content">
                    <div class="result-item">
                        <div class="result-item-icon">⚠️</div>
                        <div class="result-item-content">
                            <div class="result-item-label">Error Details</div>
                            <div class="result-item-value">${error.message}</div>
                        </div>
                    </div>
                    <div class="result-item">
                        <div class="result-item-icon">💡</div>
                        <div class="result-item-content">
                            <div class="result-item-label">Suggestion</div>
                            <div class="result-item-value">Please check the console for more details and try again.</div>
                        </div>
                    </div>
                </div>
            </div>`;
        
        showStatus('zkProofResult', 'error', `❌ Failed to generate zkProof: ${error.message}`);
    }
}

// Generate zkInput button click handler
async function generateZkInput() {
    try {
        // Check if OAuth2 login has been completed by looking at callbackResult
        const callbackResult = document.getElementById('callbackResult');
        if (!callbackResult || callbackResult.style.display === 'none' || !callbackResult.innerHTML.includes('ID Token')) {
            showStatus('zkInputResult', 'error', '❌ Please complete OAuth2 login first');
            return;
        }

        // Extract ID Token from callbackResult
        const idTokenMatch = callbackResult.innerHTML.match(/ID Token<\/div>\s*<div class="result-item-value long">([^<]+)/);
        if (!idTokenMatch) {
            showStatus('zkInputResult', 'error', '❌ Could not find ID Token in OAuth result');
            return;
        }
        
        const idToken = idTokenMatch[1].trim();
        console.log('🔄 Using ID Token for zkInput generation:', idToken);
        
        // Get random parameters from randomResult element
        const randomResult = document.getElementById('randomResult');
        if (!randomResult || randomResult.style.display === 'none' || !randomResult.innerHTML.includes('Random Parameters Generated')) {
            showStatus('zkInputResult', 'error', '❌ Please generate random parameters first');
            return;
        }
        
        // Extract parameters from randomResult HTML content
        const maxEpochMatch = randomResult.innerHTML.match(/Max Epoch<\/div>\s*<div class="result-item-value">([^<]+)/);
        const randomnessMatch = randomResult.innerHTML.match(/Randomness<\/div>\s*<div class="result-item-value long">([^<]+)/);
        const userSaltMatch = randomResult.innerHTML.match(/User Salt<\/div>\s*<div class="result-item-value long">([^<]+)/);
        
        if (!maxEpochMatch || !randomnessMatch || !userSaltMatch) {
            showStatus('zkInputResult', 'error', '❌ Could not extract parameters from random result');
            return;
        }
        
        const maxEpoch = maxEpochMatch[1].trim();
        const randomness = randomnessMatch[1].trim();
        const userSalt = userSaltMatch[1].trim();
        
        console.log('🔍 Debug: Extracted parameters:', { maxEpoch, randomness, userSalt });

        const {zkInput, zkAddress, suiFields} = await generate_zkinput(idToken, userSalt, maxEpoch, randomness);
        console.log("zkinput", zkInput)
        console.log("zkAddress", zkAddress)
        console.log("🔍 zkAddress type:", typeof zkAddress);
        console.log("🔍 zkAddress length:", zkAddress ? zkAddress.length : 0);
        console.log("🔍 zkAddress preview:", zkAddress ? zkAddress.substring(0, 50) + '...' : 'null');
        
        // Store zkInput data globally
        currentZkInput = zkInput;
        currentZkAddress = zkAddress;
        currentSuiFields = suiFields;
        console.log('🔍 Debug: Stored currentZkInput =', currentZkInput);
        console.log('🔍 Debug: Stored currentZkAddress =', currentZkAddress);
        console.log("🔍 Debug: Stored currentSuiFields =", currentSuiFields);
        // Display zkInput result in a formatted way
        const zkInputResult = document.getElementById('zkInputResult');
        zkInputResult.style.display = 'block';
        zkInputResult.innerHTML = `
            <div class="result-card">
                <div class="result-header">
                    <div class="result-icon">🔐</div>
                    <h3 class="result-title">zkInput Generated</h3>
                    <div class="result-time">${new Date().toLocaleString()}</div>
                </div>
                <div class="result-content">
                    <div class="result-item">
                        <div class="result-item-icon">🏠</div>
                        <div class="result-item-content">
                            <div class="result-item-label">zkAddress</div>
                            <div class="result-item-value long">${zkAddress}</div>
                        </div>
                    </div>
                    <div class="result-item">
                        <div class="result-item-icon">📊</div>
                        <div class="result-item-content">
                            <div class="result-item-label">zkInput Data</div>
                            <div class="result-section-content">
                                <div style="max-height: 300px; overflow-y: auto; font-family: 'Courier New', monospace; font-size: 11px; line-height: 1.3; background: #ffffff; padding: 12px; border-radius: 6px; border: 1px solid #dee2e6; white-space: pre-wrap; word-wrap: break-word; width: 100%; box-sizing: border-box;">
                                    ${JSON.stringify(zkInput, null, 2)}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>`;
        
        // Enable zkAddress generation button
        document.getElementById('generateZkAddressBtn').disabled = false;
        
        // Enable zkLogin transfer button
        document.getElementById('zkLoginTransferBtn').disabled = false;
        
        // Enable and update fund section now that we have zkAddress
        updateFundSection();
        
    } catch (error) {
        console.error('❌ Failed to generate zkInput:', error);
        showStatus('zkInputResult', 'error', `❌ Generation failed: ${error.message}`);
    }
}

// Generate zkAddress button click handler
async function generateZkAddress() {
    console.log('🔍 Debug: generateZkAddress called');
    console.log('🔍 Debug: generatedParams =', generatedParams);
    
    // Check if random parameters have been generated by looking at the DOM
    const randomResult = document.getElementById('randomResult');
    console.log('🔍 Debug: randomResult element =', randomResult);
    if (randomResult) {
        console.log('🔍 Debug: randomResult.style.display =', randomResult.style.display);
        console.log('🔍 Debug: randomResult.innerHTML =', randomResult.innerHTML);
    }
    
    if (!randomResult || randomResult.style.display === 'none' || !randomResult.innerHTML.includes('Random Parameters Generated')) {
        console.log('❌ Debug: DOM check failed - randomResult not found or not displayed or no success message');
        showStatus('loginStatus', 'error', '❌ Please generate random parameters first!');
        return;
    }
    
    // Also check if generatedParams variable is set (for backward compatibility)
    if (!generatedParams) {
        console.log('❌ Debug: generatedParams variable check failed - variable is null/undefined');
        showStatus('loginStatus', 'error', '❌ Please generate random parameters first!');
        return;
    }
    
    console.log('✅ Debug: All checks passed, proceeding with zkAddress generation');
    
    const generateZkAddressBtn = document.getElementById('generateZkAddressBtn');
    const zkAddressResult = document.getElementById('zkAddressResult');
    
    try {
        // Check if zkInput has been generated first
        const zkInputResult = document.getElementById('zkInputResult');
        if (!zkInputResult || !zkInputResult.innerHTML.includes('zkInput Generated')) {
            throw new Error('Please generate zkInput first before generating zkAddress');
        }
        
        // Show loading state
        generateZkAddressBtn.innerHTML = '<span class="loading"></span>Generating...';
        generateZkAddressBtn.disabled = true;
        
        // Get the ID Token from the callback result
        const callbackResult = document.getElementById('callbackResult');
        if (!callbackResult || !callbackResult.innerHTML.includes('ID Token')) {
            throw new Error('Please complete OAuth2 login first to get JWT token');
        }
        
        // Extract ID Token from the displayed result
        const idTokenMatch = callbackResult.innerHTML.match(/ID Token<\/div>\s*<div class="result-item-value long">([^<]+)/);
        if (!idTokenMatch) {
            throw new Error('Could not find ID Token in the result');
        }
        
        const idToken = idTokenMatch[1].trim();
        console.log('🔄 Using ID Token for zkAddress generation:', idToken);
        
        // Use the stored zkInput data directly instead of parsing HTML
        console.log('🔄 Using stored zkInput data...');
        console.log('🔍 Debug: currentZkInput =', currentZkInput);
        if (!currentZkInput) {
            throw new Error('zkInput data not found. Please generate zkInput first.');
        }
        
        const zkInput = currentZkInput;
        console.log('✅ zkInput data retrieved from memory:', zkInput);
        
        // Now generate zkAddress using the zkInput
        console.log('🔄 Generating zkAddress using zkInput...');
        const zkAddress = await get_zk_address(zkInput);
        console.log('✅ zkAddress generated:', zkAddress);
        
        // Display zkAddress result
        zkAddressResult.style.display = 'block';
        zkAddressResult.innerHTML = `
            <div class="result-card">
                <div class="result-header">
                    <div class="result-icon">🔑</div>
                    <h3 class="result-title">zkAddress Generated</h3>
                    <div class="result-time">${new Date().toLocaleString()}</div>
                </div>
                <div class="result-content">
                    <div class="result-item">
                        <div class="result-item-icon">📍</div>
                        <div class="result-item-content">
                            <div class="result-item-label">zkAddress</div>
                            <div class="result-item-value long">${zkAddress}</div>
                        </div>
                    </div>
                </div>
            </div>`;
        
        // Enable zkProof generation button
        document.getElementById('generateZkProofBtn').disabled = false;
        
        // Show success status
        showStatus('loginStatus', 'success', '✅ zkAddress generated successfully!');
        
    } catch (error) {
        console.error('Failed to generate zkAddress:', error);
        showStatus('loginStatus', 'error', '❌ Failed to generate zkAddress: ' + error.message);
        zkAddressResult.style.display = 'block';
        zkAddressResult.innerHTML = `
            <div class="result-card">
                <div class="result-header">
                    <div class="result-icon">❌</div>
                    <h3 class="result-title">Generation Failed</h3>
                    <div class="result-time">${new Date().toLocaleString()}</div>
                </div>
                <div class="result-content">
                    <div class="result-item">
                        <div class="result-item-icon">⚠️</div>
                        <div class="result-item-content">
                            <div class="result-item-label">Error Details</div>
                            <div class="result-item-value">${error.message}</div>
                        </div>
                    </div>
                </div>
            </div>`;
    } finally {
        // Restore button state
        generateZkAddressBtn.innerHTML = 'Generate zkAddress via JWT';
        generateZkAddressBtn.disabled = false;
    }
}

// Start OAuth2 login
async function startOAuthLogin() {
    console.log('🔍 Debug: startOAuthLogin called');
    console.log('🔍 Debug: generatedParams =', generatedParams);
    
    // Check if random parameters have been generated by looking at the DOM
    const randomResult = document.getElementById('randomResult');
    console.log('🔍 Debug: randomResult element =', randomResult);
    if (randomResult) {
        console.log('🔍 Debug: randomResult.style.display =', randomResult.style.display);
        console.log('🔍 Debug: randomResult.innerHTML =', randomResult.innerHTML);
    }
    
    if (!randomResult || randomResult.style.display === 'none' || !randomResult.innerHTML.includes('Random Parameters Generated')) {
        console.log('❌ Debug: DOM check failed - randomResult not found or not displayed or no success message');
        showStatus('loginStatus', 'error', '❌ Please generate random parameters first!');
        return;
    }
    
    // Also check if generatedParams variable is set (for backward compatibility)
    if (!generatedParams) {
        console.log('❌ Debug: generatedParams variable check failed - variable is null/undefined');
        showStatus('loginStatus', 'error', '❌ Please generate random parameters first!');
        return;
    }
    
    console.log('✅ Debug: All checks passed, proceeding with OAuth2 login');
    
    const loginBtn = document.getElementById('loginBtn');
    const oauthInfo = document.getElementById('oauthInfo');
    const oauthStatus = document.getElementById('oauthStatus');
    
    try {
        // Show OAuth information
        oauthInfo.style.display = 'block';
        oauthStatus.textContent = 'Starting OAuth2 flow...';
        
        // Disable login button
        loginBtn.disabled = true;
        loginBtn.innerHTML = '<span class="loading"></span>OAuth2 flow in progress...';
        
        // Start OAuth2 server
        await startOAuthServer();
        
        // Update status
        oauthStatus.textContent = 'OAuth2 server started, opening login page...';
        
        // Open Google login page
        const popup = window.open(generatedParams.authUrl, '_blank', 'width=500,height=600');
        
        // Store popup reference to global variable
        window.currentPopup = popup;
        
        // Use multiple detection strategies to ensure nothing is missed
        let checkCount = 0;
        let lastUrl = '';
        let oauthCompleted = false;
                
        // Strategy 1: Immediate check (check as soon as popup opens)
        const immediateCheck = () => {
            try {
                if (popup && !popup.closed) {
                    const popupUrl = popup.location.href;
                    console.log(`🚀 Immediate check of popup window URL:`, popupUrl);
                    
                    if (popupUrl.includes('id_token=')) {
                        console.log('✅ Immediately detected id_token!');
                        handleOAuthSuccessFromPopup(popupUrl);
                        return true;
                    }
                }
                        } catch (e) {
                console.log('Immediate check cross-origin access failed:', e.message);
            }
            return false;
        };
        
        // Strategy 2: Ultra-high frequency polling (check every 10ms)
        const startUltraFastPolling = () => {
            const checkInterval = setInterval(() => {
                if (oauthCompleted) {
                    clearInterval(checkInterval);
                        return;
                    }
                    
                checkCount++;
                try {
                    if (popup && !popup.closed) {
                        const popupUrl = popup.location.href;
                        
                        // Only process when URL actually changes
                        if (popupUrl !== lastUrl) {
                            lastUrl = popupUrl;
                            console.log(`🔍 Ultra-high frequency check (${checkCount}th time):`, popupUrl);
                        
                            // Check if it contains id_token
                            if (popupUrl.includes('id_token=')) {
                                console.log('✅ Ultra-high frequency detection found id_token!');
                                oauthCompleted = true;
                                clearInterval(checkInterval);
                                handleOAuthSuccessFromPopup(popupUrl);
                                return;
                            }
                            
                            // Check if redirected to our domain
                            if (popupUrl.includes('localhost:5173')) {
                                console.log('✅ Popup window redirected to localhost:5173');
                            
                                // Even without id_token, try to close popup window
                            try {
                                popup.close();
                                    console.log('✅ Popup window closed');
                            } catch (e) {
                                    console.log('❌ Cannot automatically close popup window');
                                }
                                
                                // Force update main page status
                                forceUpdateMainPageStatus();
                                oauthCompleted = true;
                                clearInterval(checkInterval);
                                return;
                            }
                        }
                    } else if (popup && popup.closed) {
                        console.log('✅ Popup window closed');
                        oauthCompleted = true;
                        clearInterval(checkInterval);
                        return;
                }
            } catch (e) {
                    // Cross-origin error, continue checking
                    if (checkCount % 100 === 0) { // Print every 100 times to avoid spam
                        console.log('Cross-origin access failed, continuing to check...');
                    }
            }
            }, 10); // Check every 10ms, ultra-high frequency!
        
            // Store timer reference
            window.ultraFastCheckInterval = checkInterval;
            
            // Set timeout to avoid infinite checking
            setTimeout(() => {
                if (!oauthCompleted) {
                    console.log('⏰ Ultra-high frequency check timeout, stopping');
                    clearInterval(checkInterval);
                    oauthCompleted = true;
                }
            }, 30000); // 30 second timeout
        };
        
        // Strategy 3: Delayed start of ultra-high frequency check (give popup some loading time)
        setTimeout(() => {
            if (!oauthCompleted) {
                console.log('🚀 Starting ultra-high frequency check...');
                startUltraFastPolling();
            }
        }, 100);
        
        // Execute immediate check once
        if (!immediateCheck()) {
            // If immediate check fails, start ultra-high frequency check immediately
            console.log('🚀 Immediate check failed, starting ultra-high frequency check immediately...');
            startUltraFastPolling();
        }
        
        // Store timer reference for cleanup
        window.oauthCheckInterval = null; // No longer using old check method
        
    } catch (error) {
        console.error('Failed to start OAuth2:', error);
        showStatus('loginStatus', 'error', '❌ Failed to start OAuth2: ' + error.message);
        oauthStatus.textContent = 'Start failed';
        loginBtn.disabled = false;
        loginBtn.innerHTML = 'Start OAuth2 Login';
    }
}

// Start OAuth2 server
async function startOAuthServer() {
    try {
        const response = await fetch('/api/start-oauth', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(generatedParams)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        return await response.json();
    } catch (error) {
        console.log('OAuth server start failed, using simulation mode:', error.message);
        // Simulate OAuth server start
        return { success: true, message: 'Simulation mode' };
    }
}

// Poll OAuth status
function pollOAuthStatus() {
    const oauthStatus = document.getElementById('oauthStatus');
    const callbackResult = document.getElementById('callbackResult');
    
    // Simulate polling check
    const checkInterval = setInterval(async () => {
        // Store polling interval reference to global variable for later stopping
        window.oauthPollInterval = checkInterval;
        try {
            // This should call backend API to check OAuth status
            const response = await fetch('/api/oauth-status');
            
            if (response.ok) {
                const data = await response.json();
                
                if (data.completed) {
                    clearInterval(checkInterval);
                    oauthStatus.textContent = '✅ OAuth2 login completed!';
                    
                    // Display callback results
                    callbackResult.style.display = 'block';
                    callbackResult.innerHTML = `
                        <div class="result-card">
                            <div class="result-header">
                                <div class="result-icon">🎉</div>
                                <h3 class="result-title">OAuth2 Login Successful</h3>
                                <div class="result-time">${new Date().toLocaleString()}</div>
                            </div>
                            <div class="result-content">
                                <div class="result-item">
                                    <div class="result-item-icon">🔑</div>
                                    <div class="result-item-content">
                                        <div class="result-item-label">ID Token</div>
                                        <div class="result-item-value long">${data.idToken}</div>
                                    </div>
                                </div>
                            </div>
                        </div>`;
                    
                    // Re-enable login button
                    document.getElementById('loginBtn').disabled = false;
                    document.getElementById('loginBtn').innerHTML = 'Start OAuth2 Login';
                    
                    return;
                }
            }
        } catch (error) {
            console.log('Failed to check OAuth status:', error.message);
        }
        
        // Simulate progress update
        oauthStatus.textContent = 'Waiting for user login...';
    }, 2000);
    
    // Set timeout
    setTimeout(() => {
        clearInterval(checkInterval);
        oauthStatus.textContent = '⏰ Login timeout, please retry';
        document.getElementById('loginBtn').disabled = false;
        document.getElementById('loginBtn').innerHTML = 'Start OAuth2 Login';
    }, 300000); // 5 minute timeout
}

// Show status information
function showStatus(elementId, type, message) {
    const element = document.getElementById(elementId);
    element.style.display = 'block';
    element.className = `status ${type}`;
    element.textContent = message;
    
    // Auto-hide error and success status
    if (type !== 'info') {
        setTimeout(() => {
            element.style.display = 'none';
        }, 5000);
    }
}

// Page initialization after loading
document.addEventListener('DOMContentLoaded', function() {
    console.log('Kzero Demo page loaded');
    
    // Check if URL contains OAuth callback parameters
    const urlParams = new URLSearchParams(window.location.search);
    const hash = window.location.hash;
    
    if (hash && hash.includes('id_token=')) {
        // Handle OAuth callback
        handleOAuthCallback(hash);
    }
    
    // Listen for URL hash changes (when Google redirects back)
    window.addEventListener('hashchange', function() {
        const newHash = window.location.hash;
        if (newHash && newHash.includes('id_token=')) {
            console.log('Detected URL hash change with id_token');
            handleOAuthCallback(newHash);
        }
    });
    
    // Listen for postMessage from popup window
    window.addEventListener('message', function(event) {
        console.log('🔔 Received postMessage:', event.data);
        console.log('🔔 Message source:', event.origin);
        console.log('🔔 Message type:', event.data?.type);
        
        if (event.data && event.data.type === 'oauth_success') {
            console.log('✅ Received OAuth success message, ID Token:', event.data.idToken);
            // OAuth login successful
            handleOAuthSuccess(event.data.idToken, event.data.callbackUrl);
        } else if (event.data && event.data.type === 'oauth_error') {
            console.log('❌ Received OAuth error message:', event.data.error);
            // OAuth login failed
            handleOAuthError(event.data.error);
        } else {
            console.log('⚠️ Received unknown message type:', event.data);
        }
    });
    
    // Periodically check URL hash (as backup)
    setInterval(() => {
        const currentHash = window.location.hash;
        if (currentHash && currentHash.includes('id_token=') && !window.oauthProcessed) {
            console.log('Periodic check found id_token');
            window.oauthProcessed = true; // Prevent duplicate processing
            handleOAuthCallback(currentHash);
        }
    }, 1000);
});

// Handle OAuth callback
function handleOAuthCallback(hash) {
    console.log('Handling OAuth callback, hash:', hash);
    
    if (hash && hash.includes('id_token=')) {
        const idToken = hash.split('id_token=')[1].split('&')[0];
        console.log('Extracted ID Token:', idToken);
        handleOAuthSuccess(idToken, window.location.href);
        
        // Clear hash from URL to avoid duplicate processing
        if (window.history && window.history.replaceState) {
            window.history.replaceState(null, null, window.location.pathname);
        }
    } else {
        console.log('No id_token found in hash');
    }
}

// Handle OAuth success
async function handleOAuthSuccess(idToken, callbackUrl) {
    console.log('OAuth login successful, ID Token:', idToken);
    
    const callbackResult = document.getElementById('callbackResult');
    const oauthStatus = document.getElementById('oauthStatus');
    const loginBtn = document.getElementById('loginBtn');
    const generateZkAddressBtn = document.getElementById('generateZkAddressBtn');
    const generateZkInputBtn = document.getElementById('generateZkInputBtn');
    
    try {
        // Display callback results with ID Token only
    callbackResult.style.display = 'block';
        callbackResult.innerHTML = `
            <div class="result-card">
                <div class="result-header">
                    <div class="result-icon">🎉</div>
                    <h3 class="result-title">OAuth2 Login Successful</h3>
                    <div class="result-time">${new Date().toLocaleString()}</div>
                </div>
                <div class="result-content">
                    <div class="result-item">
                        <div class="result-item-icon">🔑</div>
                        <div class="result-item-content">
                            <div class="result-item-label">ID Token</div>
                            <div class="result-item-value long">${idToken}</div>
                        </div>
                    </div>
                </div>
            </div>`;
        
        // Enable the generate zkInput button initially (zkAddress will be enabled after zkInput is generated)
        if (generateZkInputBtn) {
            generateZkInputBtn.disabled = false;
            generateZkInputBtn.innerHTML = 'Generate zkInput via JWT';
        }
        
        // zkAddress button remains disabled until zkInput is generated
        if (generateZkAddressBtn) {
            generateZkAddressBtn.disabled = true;
            generateZkAddressBtn.innerHTML = 'Generate zkAddress via JWT (requires zkInput)';
        }
        
    } catch (error) {
        console.error('❌ Failed to process OAuth success:', error);
        
        // Display results if processing fails
        callbackResult.style.display = 'block';
        callbackResult.innerHTML = `
            <div class="result-card">
                <div class="result-header">
                    <div class="result-icon">🎉</div>
                    <h3 class="result-title">OAuth2 Login Successful</h3>
                    <div class="result-time">${new Date().toLocaleString()}</div>
                </div>
                <div class="result-content">
                    <div class="result-item">
                        <div class="result-item-icon">❌</div>
                        <div class="result-item-content">
                            <div class="result-item-label">Processing Status</div>
                            <div class="result-item-value">Processing failed: ${error.message}</div>
                        </div>
                    </div>
                    <div class="result-item">
                        <div class="result-item-icon">🔑</div>
                        <div class="result-item-content">
                            <div class="result-item-label">ID Token</div>
                            <div class="result-item-value long">${idToken}</div>
                        </div>
                    </div>
                </div>
            </div>`;
    }
    
    // Update OAuth status
    if (oauthStatus) {
        oauthStatus.textContent = '✅ OAuth2 login completed!';
    }
    
    // Show success status
    showStatus('loginStatus', 'success', '✅ OAuth2 login successful!');
    
    // Re-enable login button
    if (loginBtn) {
        loginBtn.disabled = false;
        loginBtn.innerHTML = 'Start OAuth2 Login';
    }
    
    // Mark OAuth flow as completed
    window.oauthProcessed = true;
    
    console.log('OAuth flow processing completed');
    
    // Stop polling check
    if (window.oauthCheckInterval) {
        clearInterval(window.oauthCheckInterval);
    }
}

// Handle OAuth error
function handleOAuthError(error) {
    const oauthStatus = document.getElementById('oauthStatus');
    const loginBtn = document.getElementById('loginBtn');
    
    // Update OAuth status
    if (oauthStatus) {
        oauthStatus.textContent = '❌ OAuth2 login failed';
    }
    
    // Show error status
    showStatus('loginStatus', 'error', '❌ OAuth2 login failed: ' + error);
    
    // Re-enable login button
    if (loginBtn) {
        loginBtn.disabled = false;
        loginBtn.innerHTML = 'Start OAuth2 Login';
    }
}

// Handle OAuth success from popup window
async function handleOAuthSuccessFromPopup(popupUrl) {
    console.log('🎉 Handling OAuth success from popup window:', popupUrl);
    
    // Extract id_token
    const hash = popupUrl.split('#')[1];
    if (hash && hash.includes('id_token=')) {
        const idToken = hash.split('id_token=')[1].split('&')[0];
        console.log('✅ Extracted ID Token from popup window URL:', idToken);
        
        // Handle OAuth success (this will calculate zkAddress)
        await handleOAuthSuccess(idToken, popupUrl);
        
        // Try to close popup window
        try {
            if (window.currentPopup && !window.currentPopup.closed) {
                window.currentPopup.close();
                console.log('✅ Popup window closed');
            }
        } catch (e) {
            console.log('❌ Cannot automatically close popup window, please close manually');
        }
    } else {
        console.log('❌ No id_token found in popup window URL');
        // Even without id_token, update status
        forceUpdateMainPageStatus();
    }
}

// Force update main page status
async function forceUpdateMainPageStatus() {
    console.log('🔄 Force updating main page OAuth status');
    
    const oauthStatus = document.getElementById('oauthStatus');
    const callbackResult = document.getElementById('callbackResult');
    const loginBtn = document.getElementById('loginBtn');
    const generateZkAddressBtn = document.getElementById('generateZkAddressBtn');
    const generateZkInputBtn = document.getElementById('generateZkInputBtn');
    
    // Update OAuth status
    if (oauthStatus) {
        oauthStatus.textContent = '✅ OAuth2 login completed!';
    }
    
    // Try to calculate zkAddress if we have the ID Token from popup
    try {
        // Since we don't have the ID Token in this context, we'll show a message
        if (callbackResult) {
            callbackResult.style.display = 'block';
            callbackResult.innerHTML = `
                <div class="result-card">
                    <div class="result-header">
                        <div class="result-icon">🎉</div>
                        <h3 class="result-title">OAuth2 Login Successful</h3>
                        <div class="result-time">${new Date().toLocaleString()}</div>
                    </div>
                    <div class="result-content">
                        <div class="result-item">
                            <div class="result-item-icon">🔑</div>
                            <div class="result-item-content">
                                <div class="result-item-label">ID Token</div>
                                <div class="result-item-value">Received via popup window</div>
                            </div>
                        </div>
                    </div>
                </div>`;
        }
        
        // Enable the generate zkAddress and zkInput buttons
        if (generateZkAddressBtn) {
            generateZkAddressBtn.disabled = false;
            generateZkAddressBtn.innerHTML = 'Generate zkAddress via JWT';
        }
        
        if (generateZkInputBtn) {
            generateZkInputBtn.disabled = false;
            generateZkInputBtn.innerHTML = 'Generate zkInput via JWT';
        }
        
    } catch (error) {
        console.log('Could not calculate zkAddress in force update:', error);
        if (callbackResult) {
            callbackResult.style.display = 'block';
            callbackResult.innerHTML = `
                <div class="result-card">
                    <div class="result-header">
                        <div class="result-icon">🎉</div>
                        <h3 class="result-title">OAuth2 Login Successful</h3>
                        <div class="result-time">${new Date().toLocaleString()}</div>
                    </div>
                    <div class="result-content">
                        <div class="result-item">
                            <div class="result-item-icon">🔑</div>
                            <div class="result-item-content">
                                <div class="result-item-label">ID Token</div>
                                <div class="result-item-value">Received via popup window</div>
                            </div>
                        </div>
                    </div>
                </div>`;
        }
    }
    
    // Update login button status
    if (loginBtn) {
        loginBtn.disabled = false;
        loginBtn.innerHTML = 'Start OAuth2 Login';
    }
    
    // Stop OAuth status polling to prevent status override
    if (window.oauthPollInterval) {
        clearInterval(window.oauthPollInterval);
        console.log('✅ OAuth status polling stopped');
    }
    
    // Stop ultra-high frequency check
    if (window.ultraFastCheckInterval) {
        clearInterval(window.ultraFastCheckInterval);
        console.log('✅ Ultra-high frequency check stopped');
    }
    
    // Show success status
    showStatus('loginStatus', 'success', '✅ OAuth2 login successful!');
}

// Execute zkLogin Transfer
async function executeZkLoginTransfer() {
    console.log('🚀 Starting zkLogin transfer...');
    console.log('🔄 Function called at:', new Date().toLocaleString());
    
    try {
        // Reset progress bar and result display for fresh start
        const progressContainer = document.getElementById('zkLoginTransferProgress');
        const progressFill = document.getElementById('zkLoginTransferProgressFill');
        const progressText = document.getElementById('zkLoginTransferProgressText');
        const progressStatus = document.getElementById('zkLoginTransferProgressStatus');
        
        // Reset progress bar
        if (progressFill) progressFill.style.width = '0%';
        if (progressText) progressText.textContent = '0%';
        if (progressStatus) progressStatus.textContent = '🚀 Starting zkLogin transfer...';
        
        // Show progress container
        progressContainer.style.display = 'block';
        
        // Hide previous result and clear content
        const previousTransferResult = document.getElementById('zkLoginTransferResult');
        if (previousTransferResult) {
            previousTransferResult.style.display = 'none';
            previousTransferResult.innerHTML = ''; // Clear previous content
        }
        
        // Reset button state to ensure it's ready for new transfer
        const initialTransferBtn = document.getElementById('zkLoginTransferBtn');
        initialTransferBtn.disabled = false;
        initialTransferBtn.textContent = 'Execute zkLogin Transfer';
        
        // Check if all required data is available
        const zkProofResult = document.getElementById('zkProofResult');
        const zkAddressResult = document.getElementById('zkAddressResult');
        
        if (!zkProofResult || zkProofResult.style.display === 'none') {
            throw new Error('Please generate zkProof first');
        }
        
        if (!zkAddressResult || zkAddressResult.style.display === 'none') {
            throw new Error('Please generate zkAddress first');
        }
        
        // Get transfer parameters
        const amount = parseFloat(document.getElementById('transferAmount').value);
        const recipientAddress = document.getElementById('recipientAddress').value.trim();
        
        if (!amount || amount <= 0) {
            throw new Error('Please enter a valid transfer amount');
        }
        
        if (!recipientAddress) {
            throw new Error('Please enter recipient address');
        }
        
        // Extract data from page
        const jwtToken = extractJwtToken();
        const zkAddress = extractZkAddress();
        const epoch = extractEpoch();
        
        if (!jwtToken || !zkAddress || !epoch) {
            throw new Error('Required data not found. Please ensure all steps are completed.');
        }
        
        // Read real proof and input data from files
        updateTransferProgress(10, '📖 Reading proof and input data...', 500);
        const proof = await readProofFile();
        const input = await readInputFile();
        
        if (!proof || !input) {
            throw new Error('Failed to load proof or input data from files');
        }
        
        updateTransferProgress(20, '📋 Data loaded successfully', 1000);
        
        // Disable button
        const transferBtn = document.getElementById('zkLoginTransferBtn');
        console.log('🔍 Button state before disabling:', {
            disabled: transferBtn.disabled,
            text: transferBtn.textContent,
            id: transferBtn.id
        });
        
        transferBtn.disabled = true;
        transferBtn.textContent = 'Transferring...';
        
        console.log('🔒 Transfer button disabled and text updated');
        console.log('🔍 Button state after disabling:', {
            disabled: transferBtn.disabled,
            text: transferBtn.textContent,
            id: transferBtn.id
        });
        
        // Update progress
        updateTransferProgress(25, '📋 Preparing transaction data...', 1000);
        
        // Create zkLogin account object
        const zkLoginAccount = {
            address: currentZkAddress,
            jwt: jwtToken,
            proof: proof,
            input: input,
            suiFields: currentSuiFields,
            ephPrivateKey: currentPrivateKey, // This should be generated properly
            epoch: epoch
        };
        console.log("zkLoginAccount", zkLoginAccount)
        
        updateTransferProgress(50, '🔐 Creating zkLogin transaction...', 1000);
        
        // Call backend to execute zkLogin transfer
        const result = await executeZkLoginTransferBackend(zkLoginAccount, amount, recipientAddress);
        
        updateTransferProgress(100, '✅ Transfer completed successfully!', 1000);
        
        // Display result
        const transferResult = document.getElementById('zkLoginTransferResult');
        transferResult.style.display = 'block';
        transferResult.innerHTML = `
            <div class="result-card">
                <div class="result-header">
                    <div class="result-icon">✅</div>
                    <h3 class="result-title">zkLogin Transfer Successful</h3>
                    <div class="result-time">${new Date().toLocaleString()}</div>
                </div>
                <div class="result-content">
                    <div class="result-item">
                        <div class="result-item-icon">💰</div>
                        <div class="result-item-content">
                            <div class="result-item-label">Amount</div>
                            <div class="result-item-value">${amount} UNIT</div>
                        </div>
                    </div>
                    <div class="result-item">
                        <div class="result-item-icon">📍</div>
                        <div class="result-item-content">
                            <div class="result-item-label">Recipient</div>
                            <div class="result-item-value long">${recipientAddress}</div>
                        </div>
                    </div>
                    <div class="result-item">
                        <div class="result-item-icon">🔗</div>
                        <div class="result-item-content">
                            <div class="result-item-label">Transaction Hash</div>
                            <div class="result-item-value long">${result.txHash || 'N/A'}</div>
                        </div>
                    </div>
                </div>
            </div>`;
        
        showStatus('zkLoginTransferResult', 'success', '✅ zkLogin transfer completed successfully!');
        
        // Re-enable button after successful transfer
        transferBtn.disabled = false;
        transferBtn.textContent = 'Execute zkLogin Transfer';
        console.log('✅ Transfer button re-enabled after successful transfer');
        console.log('🔍 Button state after re-enabling:', {
            disabled: transferBtn.disabled,
            text: transferBtn.textContent,
            id: transferBtn.id
        });
        
        // Hide progress bar after successful transfer
        setTimeout(() => {
            document.getElementById('zkLoginTransferProgress').style.display = 'none';
            console.log('📊 Progress bar hidden after successful transfer');
        }, 2000);
        
    } catch (error) {
        console.error('❌ zkLogin transfer failed:', error);
        
        // Hide progress on error
        document.getElementById('zkLoginTransferProgress').style.display = 'none';
        
        // Re-enable button on error
        const transferBtn = document.getElementById('zkLoginTransferBtn');
        transferBtn.disabled = false;
        transferBtn.textContent = 'Execute zkLogin Transfer';
        console.log('✅ Transfer button re-enabled after error');
        
        // Show error in result area
        const transferResult = document.getElementById('zkLoginTransferResult');
        transferResult.style.display = 'block';
        transferResult.innerHTML = `
            <div class="result-card">
                <div class="result-header">
                    <div class="result-icon">❌</div>
                    <h3 class="result-title">zkLogin Transfer Failed</h3>
                    <div class="result-time">${new Date().toLocaleString()}</div>
                </div>
                <div class="result-content">
                    <div class="result-item">
                        <div class="result-item-icon">⚠️</div>
                        <div class="result-item-content">
                            <div class="result-item-label">Error Details</div>
                            <div class="result-item-value">${error.message}</div>
                        </div>
                    </div>
                </div>
            </div>`;
        
        showStatus('zkLoginTransferResult', 'error', `❌ Transfer failed: ${error.message}`);
    }
}

// Helper function to update transfer progress
function updateTransferProgress(percentage, status, delay = 0) {
    setTimeout(() => {
        const progressFill = document.getElementById('zkLoginTransferProgressFill');
        const progressText = document.getElementById('zkLoginTransferProgressText');
        const progressStatus = document.getElementById('zkLoginTransferProgressStatus');
        
        if (progressFill) progressFill.style.width = percentage + '%';
        if (progressText) progressText.textContent = percentage + '%';
        if (progressStatus) progressStatus.textContent = status;
        
        console.log(`🔄 Transfer progress: ${percentage}% - ${status}`);
    }, delay);
}

// Helper functions to extract data from page
function extractJwtToken() {
    const callbackResult = document.getElementById('callbackResult');
    if (callbackResult && callbackResult.innerHTML.includes('ID Token')) {
        const idTokenMatch = callbackResult.innerHTML.match(/ID Token<\/div>\s*<div class="result-item-value long">([^<]+)/);
        if (idTokenMatch) {
            return idTokenMatch[1].trim();
        }
    }
    return null;
}

async function extractZkAddress() {
   return currentZkAddress;
}

function extractProof() {
    const zkProofResult = document.getElementById('zkProofResult');
    if (zkProofResult && zkProofResult.innerHTML.includes('zkProof Generated')) {
        // Try to extract proof from the displayed result
        // This is a simplified extraction - you might need to adjust based on actual proof structure
        return {
            proof: "0x1234567890abcdef...", // Placeholder
            publicInputs: ["0x..."] // Placeholder
        };
    }
    return null;
}

// Function to read proof.json file
async function readProofFile() {
    try {
        const response = await fetch('/api/proof');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const proofData = await response.json();
        console.log('✅ Proof data loaded via API:', proofData);
        return proofData;
    } catch (error) {
        console.error('❌ Failed to read proof.json via API:', error);
        return null;
    }
}

// Function to read input.json file
async function readInputFile() {
    try {
        const response = await fetch('/api/input');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const inputData = await response.json();
        console.log('✅ Input data loaded via API:', inputData);
        return inputData;
    } catch (error) {
        console.error('❌ Failed to read input.json via API:', error);
        return null;
    }
}

function extractEpoch() {
    const randomResult = document.getElementById('randomResult');
    if (randomResult && randomResult.innerHTML.includes('Random Parameters Generated')) {
        const maxEpochMatch = randomResult.innerHTML.match(/Max Epoch<\/div>\s*<div class="result-item-value">([^<]+)/);
        if (maxEpochMatch) {
            return parseInt(maxEpochMatch[1].trim());
        }
    }
    return 12345; // Default fallback
}

// Update fund section with zkAddress after zkInput generation
function updateFundSection() {
    console.log('🔍 updateFundSection called');
    console.log('🔍 currentZkAddress:', currentZkAddress);
    
    const fundZkAddressElement = document.getElementById('fundZkAddress');
    const fundBtn = document.getElementById('fundBtn');
    
    if (!fundZkAddressElement || !fundBtn) {
        console.error('❌ Fund section elements not found');
        return;
    }
    
    // Get zkAddress from stored global variable or fallback
    let zkAddress = currentZkAddress;
    
    if (zkAddress && zkAddress.trim()) {
        // Update the fund section with actual zkAddress
        fundZkAddressElement.textContent = zkAddress;
        fundBtn.disabled = false;
        fundBtn.textContent = 'Fund zkAddress';
        
        console.log('✅ Fund section updated with zkAddress:', zkAddress);
        
        // Highlight the fund section briefly to draw attention
        const fundSection = document.getElementById('fundSection');
        if (fundSection) {
            fundSection.style.border = '3px solid #667eea';
            fundSection.style.boxShadow = '0 10px 30px rgba(102, 126, 234, 0.3)';
            
            setTimeout(() => {
                fundSection.style.border = '';
                fundSection.style.boxShadow = '';
            }, 3000);
        }
    } else {
        console.error('❌ No zkAddress available to update fund section');
        fundZkAddressElement.textContent = 'zkAddress not available';
        fundBtn.disabled = true;
        fundBtn.textContent = 'Fund zkAddress (zkAddress not available)';
    }
}

// Fund zkAddress with Alice's account
async function fundZkAddress() {
    let notificationId = null;
    
    try {
        const fundBtn = document.getElementById('fundBtn');
        const fundResult = document.getElementById('fundResult');
        const fundAmountInput = document.getElementById('fundAmount');
        const zkAddress = document.getElementById('fundZkAddress').textContent;
        
        if (!zkAddress || zkAddress === '-') {
            throw new Error('zkAddress not found');
        }
        
        const fundAmount = parseFloat(fundAmountInput.value);
        if (!fundAmount || fundAmount <= 0) {
            throw new Error('Please enter a valid fund amount');
        }
        
        // Note: Backend now supports very large amounts using BigInt and hex strings
        // No frontend limit needed - backend will handle precision properly
        
        // Disable button and show loading
        fundBtn.disabled = true;
        fundBtn.textContent = 'Funding...';
        
        // Show floating notification for funding progress
        notificationId = showFloatingNotification({
            type: 'info',
            title: 'Funding zkAddress',
            message: `Transferring ${fundAmount} DOT from Alice to zkAddress...`,
            progress: true,
            autoClose: false
        });
        
        // Update progress to 20%
        updateNotificationProgress(notificationId, 20, 'Connecting to blockchain...');
        
        // Show loading status
        fundResult.style.display = 'block';
        fundResult.innerHTML = `
            <div class="status info">
                <span style="display: inline-block; animation: spin 1s linear infinite;">⏳</span>
                Funding zkAddress with ${fundAmount} DOT using Alice's account...
            </div>
        `;
        
        console.log(`🔄 Funding zkAddress ${zkAddress} with ${fundAmount} DOT...`);
        
        // Update progress to 40%
        updateNotificationProgress(notificationId, 40, 'Creating transaction...');
        
        // Call backend API to fund the address
        const response = await fetch('/api/fund-zkaddress', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                zkAddress: zkAddress,
                amount: fundAmount
            })
        });
        
        // Update progress to 70%
        updateNotificationProgress(notificationId, 70, 'Transaction submitted...');
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.details || errorData.error || `HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('✅ Fund result:', result);
        
        // Update progress to 90%
        updateNotificationProgress(notificationId, 90, 'Transaction confirmed...');
        
        // Complete progress and show success
        updateNotificationProgress(notificationId, 100, 'Funding completed!');
        
        // Update notification to success type
        setTimeout(() => {
            updateFloatingNotification(notificationId, {
                type: 'success',
                title: 'Funding Successful',
                message: `Successfully transferred ${fundAmount} DOT to zkAddress`,
                progress: false,
                autoClose: true,
                autoCloseDelay: 5000
            });
        }, 1000);
        
        // Show success result
        fundResult.innerHTML = `
            <div class="result-card">
                <div class="result-header">
                    <div class="result-icon">✅</div>
                    <h3 class="result-title">Funding Successful</h3>
                    <div class="result-time">${new Date().toLocaleString()}</div>
                </div>
                <div class="result-body">
                    <div class="result-item">
                        <div class="result-item-icon">🏠</div>
                        <div class="result-item-content">
                            <div class="result-item-label">Recipient Address</div>
                            <div class="result-item-value long">${zkAddress}</div>
                        </div>
                    </div>
                    <div class="result-item">
                        <div class="result-item-icon">💰</div>
                        <div class="result-item-content">
                            <div class="result-item-label">Amount Funded</div>
                            <div class="result-item-value">${fundAmount} DOT</div>
                        </div>
                    </div>
                    <div class="result-item">
                        <div class="result-item-icon">📋</div>
                        <div class="result-item-content">
                            <div class="result-item-label">Transaction Hash</div>
                            <div class="result-item-value long">${result.txHash || 'N/A'}</div>
                        </div>
                    </div>
                    <div class="result-item">
                        <div class="result-item-icon">👤</div>
                        <div class="result-item-content">
                            <div class="result-item-label">Funded by</div>
                            <div class="result-item-value">Alice (Default Account)</div>
                        </div>
                    </div>
                    <div class="result-item" id="balanceQueryItem">
                        <div class="result-item-icon">🔍</div>
                        <div class="result-item-content">
                            <div class="result-item-label">
                                Current Balance 
                                <button onclick="refreshBalance()" 
                                        style="margin-left: 10px; padding: 4px 8px; font-size: 12px; background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white; border: none; border-radius: 4px; cursor: pointer;" 
                                        title="Refresh balance">
                                    🔄
                                </button>
                            </div>
                            <div class="result-item-value" id="zkAddressBalance">
                                <span style="color: #007bff;">Querying balance...</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Query zkAddress balance after successful funding (reduced delay since backend waits for finalization)
        setTimeout(() => {
            queryZkAddressBalance(zkAddress);
        }, 500);
        
        // Re-enable button
        fundBtn.disabled = false;
        fundBtn.textContent = 'Fund zkAddress';
        
    } catch (error) {
        console.error('❌ Failed to fund zkAddress:', error);
        
        // Update notification to error
        if (notificationId) {
            updateFloatingNotification(notificationId, {
                type: 'error',
                title: 'Funding Failed',
                message: `Failed to fund zkAddress: ${error.message}`,
                progress: false,
                autoClose: true,
                autoCloseDelay: 8000
            });
        }
        
        // Show error
        const fundResult = document.getElementById('fundResult');
        fundResult.style.display = 'block';
        fundResult.innerHTML = `
            <div class="status error">
                ❌ Failed to fund zkAddress: ${error.message}
            </div>
        `;
        
        // Re-enable button
        const fundBtn = document.getElementById('fundBtn');
        fundBtn.disabled = false;
        fundBtn.textContent = 'Fund zkAddress';
    }
}

// Floating notification system
let notificationCounter = 0;
const activeNotifications = new Map();

function showFloatingNotification({ type = 'info', title, message, progress = false, autoClose = true, autoCloseDelay = 5000 }) {
    const notificationId = `notification-${++notificationCounter}`;
    
    const notification = document.createElement('div');
    notification.className = `floating-notification ${type}`;
    notification.id = notificationId;
    
    const progressHTML = progress ? `
        <div class="notification-progress">
            <div class="notification-progress-bar" id="${notificationId}-progress"></div>
        </div>
    ` : '';
    
    notification.innerHTML = `
        <div class="notification-header">
            <div class="notification-icon">
                ${type === 'success' ? '✅' : type === 'error' ? '❌' : type === 'info' ? 'ℹ️' : '📢'}
            </div>
            <div class="notification-title">${title}</div>
            <button class="notification-close" onclick="closeFloatingNotification('${notificationId}')">✕</button>
        </div>
        <div class="notification-body" id="${notificationId}-body">
            ${message}
        </div>
        ${progressHTML}
    `;
    
    document.body.appendChild(notification);
    activeNotifications.set(notificationId, notification);
    
    if (autoClose) {
        setTimeout(() => {
            closeFloatingNotification(notificationId);
        }, autoCloseDelay);
    }
    
    return notificationId;
}

function updateFloatingNotification(notificationId, { type, title, message, progress, autoClose, autoCloseDelay }) {
    const notification = activeNotifications.get(notificationId);
    if (!notification) return;
    
    if (type) {
        notification.className = `floating-notification ${type}`;
        const icon = notification.querySelector('.notification-icon');
        if (icon) {
            icon.textContent = type === 'success' ? '✅' : type === 'error' ? '❌' : type === 'info' ? 'ℹ️' : '📢';
        }
    }
    
    if (title) {
        const titleEl = notification.querySelector('.notification-title');
        if (titleEl) titleEl.textContent = title;
    }
    
    if (message) {
        const bodyEl = notification.querySelector('.notification-body');
        if (bodyEl) bodyEl.textContent = message;
    }
    
    if (progress === false) {
        const progressEl = notification.querySelector('.notification-progress');
        if (progressEl) progressEl.remove();
    }
    
    if (autoClose) {
        setTimeout(() => {
            closeFloatingNotification(notificationId);
        }, autoCloseDelay || 5000);
    }
}

function updateNotificationProgress(notificationId, percentage, message) {
    const notification = activeNotifications.get(notificationId);
    if (!notification) return;
    
    const progressBar = notification.querySelector('.notification-progress-bar');
    if (progressBar) {
        progressBar.style.width = `${percentage}%`;
    }
    
    if (message) {
        const bodyEl = notification.querySelector('.notification-body');
        if (bodyEl) bodyEl.textContent = message;
    }
}

function closeFloatingNotification(notificationId) {
    const notification = activeNotifications.get(notificationId);
    if (!notification) return;
    
    notification.classList.add('notification-slide-out');
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
        activeNotifications.delete(notificationId);
    }, 300);
}

// Refresh balance button handler
async function refreshBalance() {
    const zkAddress = document.getElementById('fundZkAddress').textContent;
    
    if (!zkAddress || zkAddress === 'Please generate zkInput first') {
        showFloatingNotification({
            type: 'error',
            title: 'No zkAddress',
            message: 'Please generate zkInput first to get a zkAddress',
            autoClose: true,
            autoCloseDelay: 3000
        });
        return;
    }
    
    // Update UI to show refreshing
    const balanceElement = document.getElementById('zkAddressBalance');
    if (balanceElement) {
        balanceElement.innerHTML = '<span style="color: #007bff;">🔄 Refreshing...</span>';
    }
    
    // Show notification
    const notificationId = showFloatingNotification({
        type: 'info',
        title: 'Refreshing Balance',
        message: 'Querying current balance from blockchain...',
        autoClose: true,
        autoCloseDelay: 3000
    });
    
    await queryZkAddressBalance(zkAddress);
}

// Query zkAddress balance
async function queryZkAddressBalance(zkAddress) {
    try {
        console.log(`🔍 Querying balance for zkAddress: ${zkAddress}`);
        
        const response = await fetch('/api/query-balance', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                address: zkAddress
            })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('✅ Balance query result:', result);
        
        const balanceElement = document.getElementById('zkAddressBalance');
        if (balanceElement) {
            const balanceInDOT = result.balance / Math.pow(10, 12); // Convert from smallest unit to DOT
            balanceElement.innerHTML = `<strong>${balanceInDOT.toFixed(6)} DOT</strong>`;
        }
        
    } catch (error) {
        console.error('❌ Failed to query balance:', error);
        
        const balanceElement = document.getElementById('zkAddressBalance');
        if (balanceElement) {
            balanceElement.innerHTML = `<span style="color: #dc3545;">Query failed: ${error.message}</span>`;
        }
    }
}

// Backend call for zkLogin transfer
async function executeZkLoginTransferBackend(zkLoginAccount, amount, recipientAddress) {
    try {
        console.log('🔄 Calling backend for zkLogin transfer...');
        console.log('zkLoginAccount:', zkLoginAccount);
        console.log('amount:', amount);
        console.log('recipientAddress:', recipientAddress);
        
        const response = await fetch('/api/zklogin-transfer', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                zkLoginAccount,
                amount,
                recipientAddress
            })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('✅ Backend zkLogin transfer result:', result);
        return result;
        
    } catch (error) {
        console.error('❌ Backend zkLogin transfer failed:', error);
        throw error;
    }
}