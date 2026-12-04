import { NextResponse } from 'next/server';

const NOTION_DATABASE_ID = '2f5a66a6b1b680339d4ecbc1b741a756';

interface SignupRequest {
  email: string;
  name?: string;
  topic?: string; // what they signed up for, e.g. a data request or early bird
}

export async function POST(request: Request) {
  try {
    const body: SignupRequest = await request.json();

    if (!body.email?.trim()) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.email.trim())) {
      return NextResponse.json(
        { error: 'Please enter a valid email address' },
        { status: 400 }
      );
    }

    const topic = typeof body.topic === 'string' ? body.topic.trim().slice(0, 200) : '';

    const notionApiKey = process.env.NOTION_API_KEY;

    if (!notionApiKey) {
      console.error('NOTION_API_KEY not configured');
      return NextResponse.json(
        { error: 'Sign-up service not configured' },
        { status: 500 }
      );
    }

    const response = await fetch('https://api.notion.com/v1/pages', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${notionApiKey}`,
        'Content-Type': 'application/json',
        'Notion-Version': '2022-06-28',
      },
      body: JSON.stringify({
        parent: {
          database_id: NOTION_DATABASE_ID,
        },
        properties: {
          Name: {
            title: [
              {
                text: {
                  content: `${body.email.trim()}${body.name ? ` (${body.name.trim()})` : ''}${topic ? ` · ${topic}` : ''}`,
                },
              },
            ],
          },
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Notion API error:', response.status, errorText);
      return NextResponse.json(
        { error: 'Failed to save sign-up' },
        { status: 500 }
      );
    }

    // Ping Slack once Notion has it. Own variable, not SLACK_WEBHOOK_URL, so setting it doesn't switch on the daily report.
    // A Slack failure is only logged: the sign-up is already saved.
    const slackUrl = process.env.SLACK_SIGNUP_WEBHOOK_URL;
    if (slackUrl) {
      const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const page = await response.json().catch(() => null);
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      const text = [
        `*Ny förfrågan på Genome* från ${esc(body.email.trim())}${name ? ` (${esc(name)})` : ''}`,
        topic && esc(topic),
        page?.url && `<${page.url}|Öppna i Notion>`,
      ].filter(Boolean).join('\n');
      await fetch(slackUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) })
        .then((r) => { if (!r.ok) console.error('Slack notify failed:', r.status); })
        .catch((err) => console.error('Slack notify failed:', err));
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Sign-up submission error:', error);
    return NextResponse.json(
      { error: 'Failed to submit sign-up' },
      { status: 500 }
    );
  }
}
