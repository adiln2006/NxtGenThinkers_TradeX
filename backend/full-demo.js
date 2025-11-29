const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function fullDemo() {
  try {
    console.log('\n╔════════════════════════════════════════════════════════════════╗');
    console.log('║         TraderX MVP - FULL APPLICATION DEMO                   ║');
    console.log('╚════════════════════════════════════════════════════════════════╝\n');

    const baseUrl = 'http://localhost:3000';

    // ========== PRO TRADER FLOW ==========
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('                    PRO TRADER ACCOUNT                          ');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // 1. Pro Login
    console.log('1️⃣  Logging in as Pro Trader...');
    const proLogin = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'demo-pro@tradex.com',
        password: 'ProTrader123!'
      })
    });
    const proAuth = await proLogin.json();
    const proToken = proAuth.access_token;
    console.log(`   ✓ Logged in: ${proAuth.user.email}`);
    console.log(`   ✓ Role: ${proAuth.user.role}`);
    console.log(`   ✓ Token: ${proToken.substring(0, 30)}...\n`);

    // 2. Get Pro's Broker Account
    console.log('2️⃣  Fetching broker account...');
    const proAccounts = await fetch(`${baseUrl}/brokers/accounts`, {
      headers: { 'Authorization': `Bearer ${proToken}` }
    }).then(r => r.json());
    const proAccountId = proAccounts[0].id;
    console.log(`   ✓ Broker: ${proAccounts[0].brokerName}`);
    console.log(`   ✓ Account ID: ${proAccountId}`);
    console.log(`   ✓ Paper Trading: ${proAccounts[0].isPaperTrading}\n`);

    // 3. Check Market Status (AI Agent)
    console.log('3️⃣  Checking market conditions (AI Agent)...');
    const marketStatus = await fetch(`${baseUrl}/agents/market-status?symbol=TSLA`).then(r => r.json());
    console.log(`   ✓ Symbol: ${marketStatus.symbol}`);
    console.log(`   ✓ Volatility Status: ${marketStatus.status}`);
    console.log(`   ✓ Volatility Score: ${marketStatus.volatility_score}\n`);

    // 4. Place PAPER TRADE (TSLA)
    console.log('4️⃣  📈 EXECUTING PAPER TRADE...');
    console.log('   Symbol: TSLA');
    console.log('   Side: BUY');
    console.log('   Quantity: 25 shares');
    console.log('   Type: MARKET');
    
    const proTrade = await fetch(`${baseUrl}/brokers/order/${proAccountId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${proToken}`
      },
      body: JSON.stringify({
        symbol: 'TSLA',
        side: 'BUY',
        type: 'MARKET',
        quantity: 25
      })
    });
    const proTradeResult = await proTrade.json();
    console.log(`\n   ✅ ORDER EXECUTED!`);
    console.log(`   ✓ Order ID: ${proTradeResult.id}`);
    console.log(`   ✓ Status: ${proTradeResult.status}`);
    console.log(`   ✓ Symbol: ${proTradeResult.symbol}`);
    console.log(`   ✓ Quantity: ${proTradeResult.quantity}\n`);

    // Wait for replication to complete
    console.log('⏳ Waiting for AI compliance check & trade replication...\n');
    await new Promise(r => setTimeout(r, 3000));

    // ========== FOLLOWER FLOW ==========
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('                    FOLLOWER ACCOUNT                            ');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // 5. Follower Login
    console.log('5️⃣  Logging in as Follower...');
    const followerLogin = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'demo-follower@tradex.com',
        password: 'Follower123!'
      })
    });
    const followerAuth = await followerLogin.json();
    const followerToken = followerAuth.access_token;
    console.log(`   ✓ Logged in: ${followerAuth.user.email}`);
    console.log(`   ✓ Role: ${followerAuth.user.role}\n`);

    // 6. Check Expert Score (AI Agent)
    console.log('6️⃣  Checking Pro Trader AI Score...');
    const expertScore = await fetch(`${baseUrl}/agents/expert/${proAuth.user.id}`).then(r => r.json());
    console.log(`   ✓ Expert Score: ${expertScore.score}/100`);
    console.log(`   ✓ Ranking: ${expertScore.ranking}`);
    console.log(`   ✓ Risk Level: ${expertScore.risk_level}\n`);

    // 7. Check Replicated Orders
    console.log('7️⃣  Checking replicated trades...');
    const replicatedOrders = await prisma.replicatedOrder.findMany({
      where: { followerId: followerAuth.user.id },
      include: {
        signal: {
          include: {
            strategy: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: 1
    });

    if (replicatedOrders.length > 0) {
      const order = replicatedOrders[0];
      console.log(`   ✅ TRADE REPLICATED SUCCESSFULLY!`);
      console.log(`   ✓ Replicated Order ID: ${order.id}`);
      console.log(`   ✓ Status: ${order.status}`);
      console.log(`   ✓ AI Decision: ${order.agentDecision}`);
      console.log(`   ✓ AI Reason: ${order.agentReason}`);
      console.log(`   ✓ Symbol: ${order.signal.symbol}`);
      console.log(`   ✓ Side: ${order.signal.side}`);
      console.log(`   ✓ Quantity: ${order.signal.quantity}`);
      console.log(`   ✓ Strategy: ${order.signal.strategy.name}\n`);
    } else {
      console.log(`   ⚠️  No replicated orders found yet.\n`);
    }

    // ========== SUMMARY ==========
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('                        DEMO SUMMARY                            ');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    const signals = await prisma.signal.count();
    const totalReplicated = await prisma.replicatedOrder.count();
    const approved = await prisma.replicatedOrder.count({ where: { agentDecision: 'APPROVED' } });
    const blocked = await prisma.replicatedOrder.count({ where: { agentDecision: 'BLOCKED' } });

    console.log('📊 Platform Statistics:');
    console.log(`   • Total Signals Created: ${signals}`);
    console.log(`   • Total Replications: ${totalReplicated}`);
    console.log(`   • AI Approved: ${approved}`);
    console.log(`   • AI Blocked: ${blocked}`);
    console.log(`   • Success Rate: ${((approved/totalReplicated)*100).toFixed(1)}%\n`);

    console.log('✅ Features Demonstrated:');
    console.log('   ✓ User Authentication (Pro & Follower roles)');
    console.log('   ✓ Broker Account Management');
    console.log('   ✓ Paper Trading Execution');
    console.log('   ✓ AI Market Monitoring Agent');
    console.log('   ✓ AI Expert Evaluation Agent');
    console.log('   ✓ AI Compliance Agent (Trade Validation)');
    console.log('   ✓ Automatic Trade Replication');
    console.log('   ✓ Copy Trading Flow (Pro → Follower)\n');

    console.log('╔════════════════════════════════════════════════════════════════╗');
    console.log('║                    DEMO COMPLETED! 🎉                          ║');
    console.log('╚════════════════════════════════════════════════════════════════╝\n');

  } catch (error) {
    console.error('\n❌ Demo failed:', error);
    throw error;
  }
}

fullDemo();
