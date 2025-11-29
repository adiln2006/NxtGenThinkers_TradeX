const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function verifyReplication() {
  try {
    console.log('Starting Replication Verification...');

    // 1. Cleanup
    await prisma.replicatedOrder.deleteMany();
    await prisma.signal.deleteMany();
    await prisma.follow.deleteMany();
    await prisma.strategy.deleteMany();
    await prisma.brokerAccount.deleteMany();
    await prisma.user.deleteMany();

    // 2. Create Users
    const proUser = await prisma.user.create({
      data: {
        email: 'pro@example.com',
        password: 'hashedpassword',
        role: 'PRO',
      },
    });
    console.log('Created Pro User:', proUser.id);

    const followerUser = await prisma.user.create({
      data: {
        email: 'follower@example.com',
        password: 'hashedpassword',
        role: 'FOLLOWER',
      },
    });
    console.log('Created Follower User:', followerUser.id);

    // 3. Connect Brokers
    await prisma.brokerAccount.create({
      data: {
        userId: proUser.id,
        brokerName: 'mock-broker',
        credentialsEncrypted: 'pro-key',
      },
    });

    await prisma.brokerAccount.create({
      data: {
        userId: followerUser.id,
        brokerName: 'mock-broker',
        credentialsEncrypted: 'follower-key',
      },
    });

    // 4. Create Strategy & Follow
    const strategy = await prisma.strategy.create({
      data: {
        proUserId: proUser.id,
        name: 'Pro Strategy',
      },
    });
    console.log('Created Strategy:', strategy.id);

    await prisma.follow.create({
      data: {
        followerId: followerUser.id,
        strategyId: strategy.id,
        allocationAmount: 1000,
        status: 'ACTIVE',
      },
    });
    console.log('Follower is following Strategy');

    // 5. Simulate Pro Trade via API (Login first)
    // We'll use fetch to call the API to ensure the full flow (Service -> Replication) works
    
    // Login Pro
    const loginRes = await fetch('http://localhost:3000/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'pro@example.com', password: 'hashedpassword' }) // Note: Password check might fail if not hashed correctly in seed, but here we created user directly. 
      // Wait, AuthService compares hash. We need to register or hash manually.
      // Let's use the API to Register instead to be safe.
    });
    
    // Actually, let's just use the Service directly via a script? 
    // No, we want to test the full flow.
    // Let's register the users via API to ensure passwords match.
  } catch (error) {
    console.error(error);
  }
}

// Rewriting to use API for user creation to handle auth correctly
async function verifyReplicationAPI() {
  const baseUrl = 'http://localhost:3000';
  
  try {
    console.log('--- Replication Verification via API ---');

    // 1. Register Pro
    const proEmail = `pro-${Date.now()}@test.com`;
    const proRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: proEmail, password: 'password123', role: 'PRO' })
    });
    const proData = await proRes.json();
    const proToken = proData.access_token;
    const proId = proData.user.id;
    console.log(`Registered Pro: ${proEmail} (${proId})`);

    // 2. Register Follower
    const followerEmail = `follower-${Date.now()}@test.com`;
    const followerRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: followerEmail, password: 'password123', role: 'FOLLOWER' })
    });
    const followerData = await followerRes.json();
    const followerToken = followerData.access_token;
    const followerId = followerData.user.id;
    console.log(`Registered Follower: ${followerEmail} (${followerId})`);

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

    // 4. Setup Following (Direct DB manipulation as we don't have API for this yet)
    // We need to create a Strategy for the Pro first (ReplicationService creates it on first trade, but we need it to follow)
    // Let's force a trade to create the strategy, or create it manually via Prisma in this script.
    
    // We need Prisma Client here to setup the 'Follow' relationship
    // Re-initializing Prisma just for this setup
    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();
    
    // Create Strategy manually
    const strategy = await prisma.strategy.create({
      data: {
        proUserId: proId,
        name: 'Pro Algo',
      }
    });
    console.log('Created Strategy via DB:', strategy.id);

    // Create Follow manually
    await prisma.follow.create({
      data: {
        followerId: followerId,
        strategyId: strategy.id,
        allocationAmount: 1000,
        status: 'ACTIVE'
      }
    });
    console.log('Follower linked to Strategy via DB');

    // 5. Place Trade as Pro
    console.log('Placing trade as Pro...');
    const orderRes = await fetch(`${baseUrl}/brokers/order/${proAccountId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${proToken}` },
      body: JSON.stringify({
        symbol: 'BTC',
        side: 'BUY',
        type: 'MARKET',
        quantity: 1.5
      })
    });
    const orderData = await orderRes.json();
    console.log('Pro Trade Placed:', orderData.id);

    // 6. Verify Replication
    // Wait a bit for async replication
    await new Promise(r => setTimeout(r, 2000));

    const signals = await prisma.signal.findMany({ where: { strategyId: strategy.id } });
    console.log('Signals created:', signals.length);

    const replicatedOrders = await prisma.replicatedOrder.findMany({ where: { followerId: followerId } });
    console.log('Replicated Orders:', replicatedOrders.length);
    if (replicatedOrders.length > 0) {
        console.log('Replication Status:', replicatedOrders[0].status);
    }

  } catch (error) {
    console.error('Verification Failed:', error);
  }
}

verifyReplicationAPI();
