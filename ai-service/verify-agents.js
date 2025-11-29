async function verifyAgents() {
  const baseUrl = 'http://localhost:8000';

  try {
    console.log('--- Verifying Python Agents ---');

    // 1. Expert Evaluation Agent
    console.log('\n1. Testing Expert Evaluation Agent...');
    const evalRes = await fetch(`${baseUrl}/agents/evaluate-expert`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        trader_id: 'test-trader',
        history: [] 
      })
    });
    const evalData = await evalRes.json();
    console.log('Response:', evalData);

    // 2. Market Monitoring Agent
    console.log('\n2. Testing Market Monitoring Agent...');
    const marketRes = await fetch(`${baseUrl}/agents/market-status?symbol=BTC`);
    const marketData = await marketRes.json();
    console.log('Response:', marketData);

    // 3. Compliance Agent (Approved)
    console.log('\n3. Testing Compliance Agent (Approved)...');
    const compRes1 = await fetch(`${baseUrl}/agents/compliance-check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        symbol: 'AAPL',
        side: 'BUY',
        quantity: 10
      })
    });
    const compData1 = await compRes1.json();
    console.log('Response:', compData1);

    // 4. Compliance Agent (Blocked)
    console.log('\n4. Testing Compliance Agent (Blocked - DOGE)...');
    const compRes2 = await fetch(`${baseUrl}/agents/compliance-check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        symbol: 'DOGE',
        side: 'BUY',
        quantity: 1000
      })
    });
    const compData2 = await compRes2.json();
    console.log('Response:', compData2);

  } catch (error) {
    console.error('Verification Failed:', error);
  }
}

verifyAgents();
