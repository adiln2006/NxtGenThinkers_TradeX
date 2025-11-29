import { io } from 'socket.io-client';
import axios from 'axios';

async function main() {
  console.log('Starting replication test...');

  // 1. Login as Trader
  console.log('Logging in as Trader...');
  try {
    const loginRes = await axios.post('http://localhost:3000/auth/login', {
      email: 'trader@example.com',
      password: 'password123',
    });
    const token = loginRes.data.access_token;
    console.log('Login successful. Token obtained.');

    // 2. Connect Socket as Follower
    console.log('Connecting to WebSocket...');
    const socket = io('http://localhost:3000');

    socket.on('connect', () => {
      console.log('Socket connected.');
    });

    const tradePromise = new Promise((resolve, reject) => {
      socket.on('newTrade', (data) => {
        console.log('Replication Event Received:', data);
        resolve(data);
      });
      setTimeout(() => reject(new Error('Timeout waiting for trade event')), 10000);
    });

    // 3. Place Trade
    console.log('Placing trade...');
    const tradeRes = await axios.post(
      'http://localhost:3000/trades/place',
      {
        symbol: 'AAPL',
        qty: 1,
        side: 'buy',
      },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    console.log('Trade placed via API:', tradeRes.data.id);

    // 4. Wait for Event
    await tradePromise;
    console.log('Test Passed: Trade replicated successfully.');
    socket.disconnect();
  } catch (error) {
    console.error('Test Failed:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
    }
  }
}

main();
