import { NextResponse } from 'next/server';

const KIT_API_BASE = 'https://api.kit.com/v4';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface SubscribePayload {
  email?: unknown;
  firstName?: unknown;
  website?: unknown;
}

export async function POST(request: Request) {
  let body: SubscribePayload;

  try {
    body = (await request.json()) as SubscribePayload;
  } catch {
    return NextResponse.json(
      { error: 'Invalid request body.' },
      { status: 400 }
    );
  }

  // Hidden honeypot field: silently succeed for simple bots
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return NextResponse.json(
      { ok: true, message: 'Check your inbox to confirm your subscription!' },
      { status: 200 }
    );
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const firstName =
    typeof body.firstName === 'string' ? body.firstName.trim().slice(0, 100) : '';

  if (!email || !EMAIL_REGEX.test(email)) {
    return NextResponse.json(
      { error: 'Please enter a valid email address.' },
      { status: 400 }
    );
  }

  const apiKey = process.env.KIT_API_KEY;
  const formId = process.env.KIT_FORM_ID;

  if (!apiKey || !formId) {
    console.error('[subscribe] Missing KIT_API_KEY or KIT_FORM_ID environment variables.');
    return NextResponse.json(
      { error: 'Newsletter signup is not configured yet. Please try again later.' },
      { status: 500 }
    );
  }

  const headers = {
    'Content-Type': 'application/json',
    'X-Kit-Api-Key': apiKey,
  };

  try {
    // 1. Create or upsert the subscriber in Kit (so optional first_name is saved)
    const subscriberPayload: { email_address: string; first_name?: string } = {
      email_address: email,
    };
    if (firstName) {
      subscriberPayload.first_name = firstName;
    }

    const createRes = await fetch(`${KIT_API_BASE}/subscribers`, {
      method: 'POST',
      headers,
      body: JSON.stringify(subscriberPayload),
    });

    if (!createRes.ok) {
      const errorText = await createRes.text();
      console.error('[subscribe] Kit subscriber upsert failed:', createRes.status, errorText);
      return NextResponse.json(
        { error: 'Could not subscribe right now. Please try again in a moment.' },
        { status: 502 }
      );
    }

    const createData = (await createRes.json().catch(() => null)) as {
      subscriber?: { state?: string };
    } | null;

    if (createData?.subscriber?.state === 'cancelled') {
      const resubscribeUrl = process.env.KIT_FORM_URL || undefined;
      return NextResponse.json(
        {
          error: resubscribeUrl
            ? 'This email was previously unsubscribed. Please use Kit\'s confirmation page to re-subscribe.'
            : 'This email was previously unsubscribed and cannot be re-added automatically.',
          resubscribeUrl,
        },
        { status: 409 }
      );
    }

    // 2. Enroll the subscriber in the configured Kit Form to trigger double opt-in & welcome flow
    const formRes = await fetch(
      `${KIT_API_BASE}/forms/${encodeURIComponent(formId)}/subscribers`,
      {
        method: 'POST',
        headers,
        body: JSON.stringify({ email_address: email }),
      }
    );

    if (!formRes.ok) {
      const errorText = await formRes.text();
      console.error('[subscribe] Kit form enrollment failed:', formRes.status, errorText);
      return NextResponse.json(
        { error: 'Could not complete your signup right now. Please try again in a moment.' },
        { status: 502 }
      );
    }

    return NextResponse.json(
      { ok: true, message: 'Check your inbox to confirm your subscription!' },
      { status: 200 }
    );
  } catch (err) {
    console.error('[subscribe] Unexpected error calling Kit API:', err);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again later.' },
      { status: 500 }
    );
  }
}

