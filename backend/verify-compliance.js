const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function verifyCompliance() {
  const baseUrl = 'http://localhost:3000';
  
  try {
    console.log('--- Compliance Verification ---');

    // 1. Register Pro
    const proEmail = `pro-comp-${Date.now()}@test.com`;
    const proRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: proEmail, password: 'password123', role: 'PRO' })
    });
    const proData = await proRes.json();
    const proToken = proData.access_token;
    const proId = proData.user.id;
    console.log(`Registered Pro: ${proId}`);

    // 2. Register Follower
    const followerEmail = `follower-comp-${Date.now()}@test.com`;
    const followerRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: followerEmail, password: 'password123', role: 'FOLLOWER' })
    });
    const followerData = await followerRes.json();
    const followerToken = followerData.access_token;
    const followerId = followerData.user.id;
    console.log(`Registered Follower: ${followerId}`);

    // 3. Connect Brokers
    await fetch(`${baseUrl}/brokers/connect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${proToken}` },
      body: JSON.stringify({ brokerName: 'mock', apiKey: 'pro-key' })
    });
    const proAccounts = await fetch(`${baseUrl}/brokers/accounts`, {
        headers: { 'Authorization': `Bearer ${proToken}` }
    }).then(r => r.json());
    const proAccountId = proAccounts[0].id;

    await fetch(`${baseUrl}/brokers/connect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${followerToken}` },
      body: JSON.stringify({ brokerName: 'mock', apiKey: 'follower-key' })
    });

    // 4. Setup Following (Manual DB)
    const strategy = await prisma.strategy.create({
      data: { proUserId: proId, name: 'Risky Algo' }
    });
    await prisma.follow.create({
      data: { followerId: followerId, strategyId: strategy.id, allocationAmount: 1000, status: 'ACTIVE' }
    });
    console.log('Follower linked to Strategy');

    // 5. Place RESTRICTED Trade (DOGE)
    console.log('Placing RESTRICTED trade (DOGE)...');
    await fetch(`${baseUrl}/brokers/order/${proAccountId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${proToken}` },
      body: JSON.stringify({ symbol: 'DOGE', side: 'BUY', type: 'MARKET', quantity: 1000 })
    });

    // Wait for replication
    await new Promise(r => setTimeout(r, 2000));

    // Check ReplicatedOrder status
    const blockedOrders = await prisma.replicatedOrder.findMany({ 
        where: { followerId: followerId, agentDecision: 'BLOCKED' } 
    });
    
    if (blockedOrders.length > 0) {
        console.log('SUCCESS: Replication was BLOCKED as expected.');
        console.log('Reason:', blockedOrders[0].agentReason);
    } else {
        console.error('FAILURE: Replication was NOT blocked.');
    }

    // 6. Place VALID Trade (AAPL)
    console.log('\nPlacing VALID trade (AAPL)...');
    await fetch(`${baseUrl}/brokers/order/${proAccountId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${proToken}` },
      body: JSON.stringify({ symbol: 'AAPL', side: 'BUY', type: 'MARKET', quantity: 10 })
    });

    // Wait for replication
    await new Promise(r => setTimeout(r, 2000));

    // Check ReplicatedOrder status
    const validOrders = await prisma.replicatedOrder.findMany({ 
        where: { followerId: followerId, agentDecision: 'APPROVED' } 
    });

    if (validOrders.length > 0) {
        console.log('SUCCESS: Replication was APPROVED as expected.');
    } else {
        console.error('FAILURE: Replication was NOT approved.');
    }

  } catch (error) {
    console.error('Verification Failed:', error);
  }
}

verifyCompliance();
