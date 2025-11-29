async function verifyIntegration() {
  const baseUrl = 'http://localhost:3000';

  try {
    console.log('--- Verifying Backend <-> AI Service Integration ---');

    // 1. Test Market Status Proxy
    console.log('\n1. Testing Market Status Proxy...');
    const marketRes = await fetch(`${baseUrl}/agents/market-status?symbol=ETH`);
    if (!marketRes.ok) throw new Error(`Market Status Failed: ${marketRes.statusText}`);
    const marketData = await marketRes.json();
    console.log('Market Status Response:', marketData);

    if (marketData.symbol === 'ETH' && marketData.status) {
        console.log('SUCCESS: Market Status Proxy works.');
    } else {
        console.error('FAILURE: Invalid Market Status response.');
    }

    // 2. Test Expert Evaluation Proxy
    console.log('\n2. Testing Expert Evaluation Proxy...');
    const expertRes = await fetch(`${baseUrl}/agents/expert/trader-123`);
    if (!expertRes.ok) throw new Error(`Expert Eval Failed: ${expertRes.statusText}`);
    const expertData = await expertRes.json();
    console.log('Expert Eval Response:', expertData);

    if (expertData.score && expertData.ranking) {
        console.log('SUCCESS: Expert Evaluation Proxy works.');
    } else {
        console.error('FAILURE: Invalid Expert Evaluation response.');
    }

  } catch (error) {
    console.error('Verification Failed:', error);
  }
}

verifyIntegration();
