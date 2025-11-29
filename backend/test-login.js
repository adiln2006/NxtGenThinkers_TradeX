// Test login with demo credentials
async function testLogin() {
  try {
    console.log('Testing login for demo-pro@tradex.com...');
    
    const res = await fetch('http://localhost:3000/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'demo-pro@tradex.com',
        password: 'ProTrader123!'
      })
    });

    console.log('Status:', res.status);
    const data = await res.json();
    console.log('Response:', JSON.stringify(data, null, 2));

    if (data.access_token) {
      console.log('✓ Login successful!');
      console.log('Token:', data.access_token.substring(0, 30) + '...');
    } else {
      console.log('✗ Login failed');
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

testLogin();
