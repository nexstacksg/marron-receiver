import { Redis } from '@upstash/redis';

// Initialize Redis (if credentials exist)
const redis = (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN)
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    })
  : null;

export default async function handler(req, res) {
  // 1. Allow only POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  // 2. Security Check
  const clientSecret = req.headers['x-bot-secret'];
  const serverSecret = process.env.BOT_SECRET;

  if (clientSecret !== serverSecret) {
    console.warn('Auth Failed', req.headers);
    return res.status(403).json({ error: 'Forbidden: Invalid Secret' });
  }

  try {
    const data = req.body;
    
    // 3. Validation
    if (!data.meta || !data.action) {
      return res.status(400).json({ error: 'Invalid Payload' });
    }

    console.log(`[RECEIVED] Action: ${data.action} from ${data.meta.from}`);

    // 4. Store in Redis (The "Inbox")
    // We append to a list called 'marron:inbox'
    if (redis) {
      await redis.lpush('marron:inbox', JSON.stringify({
        ...data,
        receivedAt: Date.now()
      }));
      
      // Also publish a simplified event for real-time listeners (if any)
      // await redis.publish('marron:events', JSON.stringify({ id: data.meta.id }));
    } else {
      console.warn('Redis not configured - Task received but not stored!');
    }

    // 5. Respond
    return res.status(200).json({ 
      status: 'accepted', 
      message: 'Task queued in NexStack Cloud Inbox',
      taskId: data.meta.id 
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}
