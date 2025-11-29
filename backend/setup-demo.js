const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function setupDemo() {
  try {
    console.log('=== TraderX Full Demo Setup ===\n');

    // Clean up previous demo data (in correct order for FK constraints)
    await prisma.replicatedOrder.deleteMany({});
    await prisma.signal.deleteMany({});
    await prisma.follow.deleteMany({});
    await prisma.strategy.deleteMany({});
    await prisma.brokerAccount.deleteMany({});
    await prisma.user.deleteMany({ where: { email: { contains: 'demo' } } });

    const baseUrl = 'http://localhost:3000';
    
    // 1. Register Pro Trader
    console.log('1. Registering Pro Trader...');
    const proRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'demo-pro@tradex.com',
        password: 'ProTrader123!',
        role: 'PRO'
      })
    });
    const proData = await proRes.json();
    const proToken = proData.access_token;
    const proId = proData.user.id;
    console.log(`   ✓ Pro Trader created: ${proData.user.email}`);
    console.log(`   ✓ User ID: ${proId}`);

    // 2. Register Follower
    console.log('\n2. Registering Follower...');
    const followerRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'demo-follower@tradex.com',
        password: 'Follower123!',
        role: 'FOLLOWER'
      })
    });
    const followerData = await followerRes.json();
    const followerToken = followerData.access_token;
    const followerId = followerData.user.id;
    console.log(`   ✓ Follower created: ${followerData.user.email}`);
    console.log(`   ✓ User ID: ${followerId}`);

    // 3. Connect Broker for Pro
    console.log('\n3. Connecting broker for Pro Trader...');
    const proConnectRes = await fetch(`${baseUrl}/brokers/connect`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${proToken}`
      },
      body: JSON.stringify({
        brokerName: 'Mock Broker - Pro',
        apiKey: 'pro-demo-key-123'
      })
    });
    const proAccount = await proConnectRes.json();
    console.log(`   ✓ Broker connected: ${proAccount.brokerName}`);
    console.log(`   ✓ Account ID: ${proAccount.id}`);

    // 4. Connect Broker for Follower
    console.log('\n4. Connecting broker for Follower...');
    const followerConnectRes = await fetch(`${baseUrl}/brokers/connect`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${followerToken}`
      },
      body: JSON.stringify({
        brokerName: 'Mock Broker - Follower',
        apiKey: 'follower-demo-key-456'
      })
    });
    const followerAccount = await followerConnectRes.json();
    console.log(`   ✓ Broker connected: ${followerAccount.brokerName}`);
    console.log(`   ✓ Account ID: ${followerAccount.id}`);

    // 5. Create Strategy for Pro
    console.log('\n5. Creating Pro Trading Strategy...');
    const strategy = await prisma.strategy.create({
      data: {
        proUserId: proId,
        name: 'Alpha Momentum Strategy',
        description: 'High-frequency momentum trading with AI oversight',
        agentRating: 85
      }
    });
    console.log(`   ✓ Strategy created: ${strategy.name}`);
    console.log(`   ✓ Strategy ID: ${strategy.id}`);

    // 6. Create Follow Relationship
    console.log('\n6. Establishing Follow Relationship...');
    const follow = await prisma.follow.create({
      data: {
        followerId: followerId,
        strategyId: strategy.id,
        allocationAmount: 5000,
        status: 'ACTIVE'
      }
    });
    console.log(`   ✓ Follower is now copying Pro Trader`);
    console.log(`   ✓ Allocation: $${follow.allocationAmount}`);

    // Return credentials for demo
    console.log('\n=== Demo Setup Complete ===');
    console.log('\n📋 Demo Credentials:');
    console.log('\nPro Trader:');
    console.log(`  Email: demo-pro@tradex.com`);
    console.log(`  Password: ProTrader123!`);
    console.log(`  Account ID: ${proAccount.id}`);
    console.log('\nFollower:');
    console.log(`  Email: demo-follower@tradex.com`);
    console.log(`  Password: Follower123!`);
    console.log(`  Account ID: ${followerAccount.id}`);

    return {
      pro: { email: 'demo-pro@tradex.com', password: 'ProTrader123!', token: proToken, accountId: proAccount.id },
      follower: { email: 'demo-follower@tradex.com', password: 'Follower123!', token: followerToken, accountId: followerAccount.id },
      strategy: strategy
    };

  } catch (error) {
    console.error('Setup failed:', error);
    throw error;
  }
}

setupDemo();
