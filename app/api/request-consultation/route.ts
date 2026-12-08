import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { hasSmtpConfig, sendConsultationRequest } from '../../lib/mailer';
import {
  sanitizeInput,
  isValidEmail,
  getClientIP,
  isRateLimited,
  withSecurityHeaders,
} from '../../lib/security';
import { sanitizeForLogging } from '../../lib/encryption';

function cleanOptional(value: unknown, maxLen = 500): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return sanitizeInput(trimmed).slice(0, maxLen);
}

function recordConsultationLocally(record: Record<string, unknown>) {
  try {
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    const filePath = path.join(dataDir, 'consultation-requests.json');
    let existing: Array<Record<string, unknown>> = [];
    if (fs.existsSync(filePath)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        if (Array.isArray(parsed)) existing = parsed;
      } catch {
        existing = [];
      }
    }
    existing.push(record);
    fs.writeFileSync(filePath, JSON.stringify(existing, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to persist consultation request locally:', err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const clientIP = getClientIP(request);
    if (isRateLimited(clientIP, 10, 60000)) {
      return withSecurityHeaders(
        NextResponse.json(
          { success: false, message: 'Too many requests. Please try again later.' },
          { status: 429 }
        )
      );
    }

    const body = await request.json();
    const firstName = cleanOptional(body.firstName, 120);
    const lastName = cleanOptional(body.lastName, 120);
    const rawEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';

    if (!firstName) {
      return withSecurityHeaders(
        NextResponse.json(
          { success: false, field: 'firstName', message: 'Please enter your first name.' },
          { status: 400 }
        )
      );
    }

    if (!lastName) {
      return withSecurityHeaders(
        NextResponse.json(
          { success: false, field: 'lastName', message: 'Please enter your last name.' },
          { status: 400 }
        )
      );
    }

    if (!rawEmail || !isValidEmail(rawEmail)) {
      return withSecurityHeaders(
        NextResponse.json(
          { success: false, field: 'email', message: 'Please enter a valid email address.' },
          { status: 400 }
        )
      );
    }

    const payload = {
      firstName,
      lastName,
      email: rawEmail,
      phone: cleanOptional(body.phone, 60),
      jobTitle: cleanOptional(body.jobTitle, 120),
      company: cleanOptional(body.company, 160),
      projectType: cleanOptional(body.projectType, 160),
      projectLocation: cleanOptional(body.projectLocation, 160),
      projectStage: cleanOptional(body.projectStage, 120),
      artBudget: cleanOptional(body.artBudget, 120),
      projectDetails: cleanOptional(body.projectDetails, 2500),
      requestedAt: new Date().toISOString(),
    };

    console.log('Consultation request received:', sanitizeForLogging({ ...payload, ipAddress: clientIP }));

    if (hasSmtpConfig()) {
      try {
        await sendConsultationRequest(payload);
      } catch (emailError) {
        console.error('Failed to send consultation email:', emailError);
        return withSecurityHeaders(
          NextResponse.json(
            { success: false, message: 'Unable to send right now. Please try again.' },
            { status: 500 }
          )
        );
      }
    } else if (process.env.NODE_ENV === 'production') {
      console.error('Consultation email attempted in production without SMTP configuration.');
      return withSecurityHeaders(
        NextResponse.json(
          { success: false, message: 'Email delivery is currently unavailable.' },
          { status: 500 }
        )
      );
    }

    recordConsultationLocally({ ...payload, ipAddress: clientIP });

    return withSecurityHeaders(
      NextResponse.json({ success: true, message: 'Thank You' }, { status: 200 })
    );
  } catch (error) {
    console.error('Consultation request error:', error);
    return withSecurityHeaders(
      NextResponse.json(
        { success: false, message: 'Please try again.' },
        { status: 500 }
      )
    );
  }
}

