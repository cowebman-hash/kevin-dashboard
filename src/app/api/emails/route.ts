import { NextResponse } from 'next/server';

const AGENTMAIL_API_KEY = process.env.AGENTMAIL_API_KEY;
const INBOX = 'buddy.claw@agentmail.to';

export async function GET() {
  try {
    // Get messages from the last 24 hours
    const response = await fetch(
      `https://api.agentmail.to/v0/inboxes/${INBOX}/messages?limit=50`,
      {
        headers: {
          'Authorization': `Bearer ${AGENTMAIL_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`AgentMail API error: ${response.status}`);
    }

    const data = await response.json();
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    // Filter to emails from the last 24 hours that are:
    // 1. Received (not sent by us)
    // 2. Forwarded from Kevin (or from kyrosity.com domain)
    const emails = (data.messages || [])
      .filter((msg: any) => {
        const msgDate = new Date(msg.timestamp);
        const isRecent = msgDate >= oneDayAgo;
        const isReceived = msg.labels?.includes('received');
        // Check if it's from Kevin or forwarded
        const fromKevin = msg.from?.includes('kevin') || 
                         msg.from?.includes('kyrosity') ||
                         msg.subject?.toLowerCase().includes('fwd:') ||
                         msg.subject?.toLowerCase().includes('fw:');
        return isRecent && isReceived && fromKevin;
      })
      .map((msg: any) => ({
        id: msg.message_id,
        from: msg.from,
        subject: msg.subject,
        preview: msg.preview?.slice(0, 100) || '',
        timestamp: msg.timestamp,
      }));

    return NextResponse.json({ emails });
  } catch (error) {
    console.error('Failed to fetch emails:', error);
    return NextResponse.json({ emails: [], error: String(error) }, { status: 500 });
  }
}
