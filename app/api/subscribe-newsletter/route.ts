import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { hasSmtpConfig, sendNewsletterSubscription } from '../../lib/mailer';
import {
  getClientIP,
  isRateLimited,
  isValidEmail,
  withSecurityHeaders,
} from '../../lib/security';
import { sanitizeForLogging } from '../../lib/encryption';

type SubscriberRecord = { email: string; subscribedAt: string };

const SUBSCRIBERS_FILE = path.join(process.cwd(), 'data', 'newsletter-subscribers.json');

/** Reads locally persisted subscribers, failing safely on read-only serverless hosts. */
function loadSubscribers(): SubscriberRecord[] {
  try {
    if (!fs.existsSync(SUBSCRIBERS_FILE)) return [];
    const parsed = JSON.parse(fs.readFileSync(SUBSCRIBERS_FILE, 'utf-8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Appends a subscriber locally when filesystem writes are permitted. */
function recordSubscriberLocally(subscriber: SubscriberRecord) {
  try {
    const dataDir = path.dirname(SUBSCRIBERS_FILE);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    const existing = loadSubscribers();
    if (existing.some((sub) => sub.email.toLowerCase() === subscriber.email.toLowerCase())) {
      return;
    }
    existing.push(subscriber);
    fs.writeFileSync(SUBSCRIBERS_FILE, JSON.stringify(existing, null, 2), 'utf-8');
  } catch (err) {
    // Expect EROFS on ephemeral serverless filesystems; email delivery is primary.
    console.error('Failed to persist newsletter subscriber locally:', err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const clientIP = getClientIP(request);
    if (isRateLimited(clientIP, 10, 60000)) {
      return withSecurityHeaders(
        NextResponse.json(
          { error: 'Too many requests. Please try again later.' },
          { status: 429 }
        )
      );
    }

    const body = await request.json();
    const normalizedEmail =
      typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';

    if (!normalizedEmail || !isValidEmail(normalizedEmail)) {
      return withSecurityHeaders(
        NextResponse.json(
          { error: 'Please provide a valid email address.' },
          { status: 400 }
        )
      );
    }

    const subscribers = loadSubscribers();
    const alreadySubscribed = subscribers.some(
      (sub) => sub.email.toLowerCase() === normalizedEmail
    );

    if (alreadySubscribed) {
      return withSecurityHeaders(
        NextResponse.json(
          { message: 'You are already subscribed to our newsletter!' },
          { status: 200 }
        )
      );
    }

    const newSubscriber: SubscriberRecord = {
      email: normalizedEmail,
      subscribedAt: new Date().toISOString(),
    };

    console.log(
      'Newsletter subscription received:',
      sanitizeForLogging({ ...newSubscriber, ipAddress: clientIP })
    );

    if (hasSmtpConfig()) {
      try {
        await sendNewsletterSubscription(newSubscriber.email, newSubscriber.subscribedAt);
      } catch (emailError) {
        console.error('Failed to send newsletter notification email:', emailError);
        return withSecurityHeaders(
          NextResponse.json(
            { error: 'Unable to complete subscription right now. Please try again.' },
            { status: 500 }
          )
        );
      }
    } else if (process.env.NODE_ENV === 'production') {
      console.error('Newsletter signup attempted in production without SMTP configuration.');
      return withSecurityHeaders(
        NextResponse.json(
          { error: 'Email delivery is currently unavailable.' },
          { status: 500 }
        )
      );
    }

    recordSubscriberLocally(newSubscriber);

    return withSecurityHeaders(
      NextResponse.json(
        {
          message:
            'Thank you for subscribing! You will receive our latest updates and special offers.',
        },
        { status: 200 }
      )
    );
  } catch (error) {
    console.error('Newsletter subscription error:', error);
    return withSecurityHeaders(
      NextResponse.json(
        { error: 'An error occurred. Please try again later.' },
        { status: 500 }
      )
    );
  }
}
