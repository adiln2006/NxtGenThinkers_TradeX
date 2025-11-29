async function verify() {
  try {
    // 1. Login
    console.log('Logging in...');
    const loginRes = await fetch('http://localhost:3000/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123'
      })
    });
    
    if (!loginRes.ok) throw new Error(`Login failed: ${loginRes.statusText}`);
    const loginData = await loginRes.json();
    const token = loginData.access_token;
    console.log('Login successful. Token:', token.substring(0, 20) + '...');

    // 2. Connect Broker
    console.log('Connecting broker...');
    const connectRes = await fetch('http://localhost:3000/brokers/connect', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        brokerName: 'mock-broker',
        apiKey: 'test-api-key-script'
      })
    });

    if (!connectRes.ok) throw new Error(`Connect failed: ${connectRes.statusText}`);
    const connectData = await connectRes.json();
    console.log('Broker connected:', connectData);

    // 2.5 Get Accounts
    console.log('Fetching accounts...');
    const accountsRes = await fetch('http://localhost:3000/brokers/accounts', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (!accountsRes.ok) throw new Error(`Get accounts failed: ${accountsRes.statusText}`);
    const accountsData = await accountsRes.json();
    console.log('Accounts:', accountsData);

    // 3. Get Positions
    console.log('Fetching positions...');
    const positionsRes = await fetch('http://localhost:3000/brokers/positions/mock-account-id', {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!positionsRes.ok) throw new Error(`Get positions failed: ${positionsRes.statusText}`);
    const positionsData = await positionsRes.json();
    console.log('Positions:', positionsData);

  } catch (error) {
    console.error('Verification failed:', error);
    process.exit(1);
  }
}

verify();
