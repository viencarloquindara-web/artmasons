'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { ChevronDown } from 'lucide-react';
import { trackEvent } from '../lib/analytics';
import { smoothScrollToElement } from '../lib/smoothScroll';

const PROJECT_STAGES = [
  'Concept / Feasibility',
  'Early Design',
  'Developed Design',
  'Construction',
  'Fit-Out / Installation',
  'Existing Property / Refurbishment',
  'Not Yet Determined',
];

const BUDGET_RANGES = [
  'Under USD 25,000',
  'USD 25,000–50,000',
  'USD 50,000–100,000',
  'USD 100,000–250,000',
  'USD 250,000–500,000',
  'USD 500,000+',
  'To be determined',
  'Prefer to discuss',
];

type FormFields = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  jobTitle: string;
  company: string;
  projectType: string;
  projectLocation: string;
  projectStage: string;
  artBudget: string;
  projectDetails: string;
};

type FormErrors = Partial<Record<'firstName' | 'lastName' | 'email', string>>;

const INITIAL_FIELDS: FormFields = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  jobTitle: '',
  company: '',
  projectType: '',
  projectLocation: '',
  projectStage: '',
  artBudget: '',
  projectDetails: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ConsultationForm() {
  const [fields, setFields] = useState<FormFields>(INITIAL_FIELDS);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'sent' | 'error'>('idle');

  const firstNameRef = useRef<HTMLInputElement>(null);
  const lastNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  const updateField = (key: keyof FormFields, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }));

    if (key === 'firstName' && value.trim() && errors.firstName) {
      setErrors((prev) => ({ ...prev, firstName: undefined }));
    }
    if (key === 'lastName' && value.trim() && errors.lastName) {
      setErrors((prev) => ({ ...prev, lastName: undefined }));
    }
    if (key === 'email' && EMAIL_REGEX.test(value.trim()) && errors.email) {
      setErrors((prev) => ({ ...prev, email: undefined }));
    }

    if (status === 'sent' || status === 'error') {
      setStatus('idle');
    }
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!fields.firstName.trim()) {
      next.firstName = 'Please enter your first name.';
    }
    if (!fields.lastName.trim()) {
      next.lastName = 'Please enter your last name.';
    }
    if (!fields.email.trim() || !EMAIL_REGEX.test(fields.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstTarget = validationErrors.firstName
        ? firstNameRef.current
        : validationErrors.lastName
          ? lastNameRef.current
          : emailRef.current;
      if (firstTarget) {
        smoothScrollToElement(firstTarget, { offsetPx: 140, durationMs: 520 });
        firstTarget.focus({ preventScroll: true });
      }
      return;
    }

    setErrors({});
    setStatus('submitting');

    try {
      const res = await fetch('/api/request-consultation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
      });

      if (res.ok) {
        trackEvent('generate_lead', { form_name: 'consultancy_consultation' });
        setStatus('sent');
        setFields(INITIAL_FIELDS);
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  const buttonLabel =
    status === 'submitting'
      ? 'Sending...'
      : status === 'sent'
        ? 'Thank You'
        : status === 'error'
          ? 'Please Try Again'
          : 'Request a Consultation';

  return (
    <section
      id="contact"
      className="am-anchor-target relative bg-[#1a1a1a] text-white overflow-hidden py-16 md:py-24 lg:py-[120px]"
    >
      {/* Background atmospheric Fragonard painting + Figma directional scrim */}
      <div className="absolute inset-0 pointer-events-none">
        <Image
          src="/consultancy/figma/contact-bg.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-left lg:object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 560px 300px at 340px 250px, rgba(20, 18, 16, 0.5) 0%, rgba(20, 18, 16, 0) 100%), linear-gradient(90deg, rgba(20, 18, 16, 0.5) 0%, rgba(20, 18, 16, 0.42) 30%, rgba(20, 18, 16, 0.72) 46%, rgba(20, 18, 16, 0.9) 56%, rgba(20, 18, 16, 0.92) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-12 lg:px-[65px] grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left editorial intro */}
        <div className="lg:col-span-5 lg:pt-4">
          <p className="am-eyebrow text-[#c9a87a] mb-5">Start a Conversation</p>
          <h2 className="am-h2 text-white mb-7">
            Start a Strategic <span className="italic font-normal text-[#c9a87a]">Art Conversation</span>
          </h2>
          <p className="am-lead text-[#e6e0d8] mb-5">
            Whether you’re developing a new destination, designing a distinctive interior or
            reimagining an existing environment, we welcome the opportunity to explore how
            Strategic Art Integration™ could contribute to your project.
          </p>
          <p className="am-body text-[#c4bcb2]">
            Engage us early in the design process to give art the consideration it deserves from
            initial strategy through to integration and delivery.
          </p>
        </div>

        {/* Right consultation form card */}
        <div className="lg:col-span-7">
          <div className="bg-[#1e1b18]/95 border border-[#463e36] p-6 sm:p-10 lg:p-12">
            <h3 className="am-h3 text-[#f3e9de] mb-8">
              Tell us about yourself and your project
            </h3>

            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* First Name * */}
                <div>
                  <label
                    htmlFor="consult-firstName"
                    className="block am-eyebrow text-[#e6e0d8] mb-2"
                  >
                    First Name <span className="text-[#c9a87a]">*</span>
                  </label>
                  <input
                    ref={firstNameRef}
                    id="consult-firstName"
                    name="firstName"
                    type="text"
                    required
                    placeholder="Jane"
                    value={fields.firstName}
                    onChange={(e) => updateField('firstName', e.target.value)}
                    data-error={Boolean(errors.firstName)}
                    aria-invalid={Boolean(errors.firstName)}
                    aria-describedby={errors.firstName ? 'consult-firstName-err' : undefined}
                    className="am-input"
                  />
                  {errors.firstName && (
                    <p id="consult-firstName-err" className="mt-2 text-[14px] text-[#f28b7d]">
                      {errors.firstName}
                    </p>
                  )}
                </div>

                {/* Last Name * */}
                <div>
                  <label
                    htmlFor="consult-lastName"
                    className="block am-eyebrow text-[#e6e0d8] mb-2"
                  >
                    Last Name <span className="text-[#c9a87a]">*</span>
                  </label>
                  <input
                    ref={lastNameRef}
                    id="consult-lastName"
                    name="lastName"
                    type="text"
                    required
                    placeholder="Smith"
                    value={fields.lastName}
                    onChange={(e) => updateField('lastName', e.target.value)}
                    data-error={Boolean(errors.lastName)}
                    aria-invalid={Boolean(errors.lastName)}
                    aria-describedby={errors.lastName ? 'consult-lastName-err' : undefined}
                    className="am-input"
                  />
                  {errors.lastName && (
                    <p id="consult-lastName-err" className="mt-2 text-[14px] text-[#f28b7d]">
                      {errors.lastName}
                    </p>
                  )}
                </div>

                {/* Email Address * */}
                <div>
                  <label
                    htmlFor="consult-email"
                    className="block am-eyebrow text-[#e6e0d8] mb-2"
                  >
                    Email Address <span className="text-[#c9a87a]">*</span>
                  </label>
                  <input
                    ref={emailRef}
                    id="consult-email"
                    name="email"
                    type="email"
                    required
                    placeholder="jane@studio.com"
                    value={fields.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    data-error={Boolean(errors.email)}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'consult-email-err' : undefined}
                    className="am-input"
                  />
                  {errors.email && (
                    <p id="consult-email-err" className="mt-2 text-[14px] text-[#f28b7d]">
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* Phone Number */}
                <div>
                  <label
                    htmlFor="consult-phone"
                    className="block am-eyebrow text-[#e6e0d8] mb-2"
                  >
                    Phone Number
                  </label>
                  <input
                    id="consult-phone"
                    name="phone"
                    type="tel"
                    placeholder="+44 20 7946 0000"
                    value={fields.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    className="am-input"
                  />
                </div>

                {/* Job Title */}
                <div>
                  <label
                    htmlFor="consult-jobTitle"
                    className="block am-eyebrow text-[#e6e0d8] mb-2"
                  >
                    Job Title
                  </label>
                  <input
                    id="consult-jobTitle"
                    name="jobTitle"
                    type="text"
                    placeholder="e.g. Development Director"
                    value={fields.jobTitle}
                    onChange={(e) => updateField('jobTitle', e.target.value)}
                    className="am-input"
                  />
                </div>

                {/* Company / Organisation */}
                <div>
                  <label
                    htmlFor="consult-company"
                    className="block am-eyebrow text-[#e6e0d8] mb-2"
                  >
                    Company / Organisation
                  </label>
                  <input
                    id="consult-company"
                    name="company"
                    type="text"
                    placeholder="e.g. Meridian Group"
                    value={fields.company}
                    onChange={(e) => updateField('company', e.target.value)}
                    className="am-input"
                  />
                </div>

                {/* Project Type */}
                <div>
                  <label
                    htmlFor="consult-projectType"
                    className="block am-eyebrow text-[#e6e0d8] mb-2"
                  >
                    Project Type
                  </label>
                  <input
                    id="consult-projectType"
                    name="projectType"
                    type="text"
                    placeholder="e.g. Hospitality"
                    value={fields.projectType}
                    onChange={(e) => updateField('projectType', e.target.value)}
                    className="am-input"
                  />
                </div>

                {/* Project Location */}
                <div>
                  <label
                    htmlFor="consult-projectLocation"
                    className="block am-eyebrow text-[#e6e0d8] mb-2"
                  >
                    Project Location
                  </label>
                  <input
                    id="consult-projectLocation"
                    name="projectLocation"
                    type="text"
                    placeholder="City or postcode"
                    value={fields.projectLocation}
                    onChange={(e) => updateField('projectLocation', e.target.value)}
                    className="am-input"
                  />
                </div>

                {/* Project Stage */}
                <div>
                  <label
                    htmlFor="consult-projectStage"
                    className="block am-eyebrow text-[#e6e0d8] mb-2"
                  >
                    Project Stage
                  </label>
                  <div className="relative">
                    <select
                      id="consult-projectStage"
                      name="projectStage"
                      value={fields.projectStage}
                      onChange={(e) => updateField('projectStage', e.target.value)}
                      className={`am-input appearance-none pr-10 ${
                        fields.projectStage ? 'text-white' : 'text-[#9e9589]'
                      }`}
                    >
                      <option value="">Select a stage</option>
                      {PROJECT_STAGES.map((stage) => (
                        <option key={stage} value={stage} className="bg-[#1e1b18] text-white">
                          {stage}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={16}
                      strokeWidth={1.4}
                      className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#c9a87a]"
                    />
                  </div>
                </div>

                {/* Indicative Art Budget */}
                <div>
                  <label
                    htmlFor="consult-artBudget"
                    className="block am-eyebrow text-[#e6e0d8] mb-2"
                  >
                    Indicative Art Budget
                  </label>
                  <div className="relative">
                    <select
                      id="consult-artBudget"
                      name="artBudget"
                      value={fields.artBudget}
                      onChange={(e) => updateField('artBudget', e.target.value)}
                      className={`am-input appearance-none pr-10 ${
                        fields.artBudget ? 'text-white' : 'text-[#9e9589]'
                      }`}
                    >
                      <option value="">Select a range</option>
                      {BUDGET_RANGES.map((range) => (
                        <option key={range} value={range} className="bg-[#1e1b18] text-white">
                          {range}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={16}
                      strokeWidth={1.4}
                      className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#c9a87a]"
                    />
                  </div>
                </div>
              </div>

              {/* Tell us about your project */}
              <div>
                <label
                  htmlFor="consult-projectDetails"
                  className="block am-eyebrow text-[#e6e0d8] mb-2"
                >
                  Tell us about your project
                </label>
                <textarea
                  id="consult-projectDetails"
                  name="projectDetails"
                  rows={4}
                  placeholder="What are you creating, and what would you like the art to contribute?"
                  value={fields.projectDetails}
                  onChange={(e) => updateField('projectDetails', e.target.value)}
                  className="am-input resize-y"
                />
              </div>

              <div>
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="am-btn-maroon w-full sm:w-auto min-w-[260px] h-[54px] px-6 sm:px-8 inline-flex items-center justify-center text-center whitespace-nowrap text-[14px] font-semibold uppercase tracking-[0.14em] disabled:opacity-70"
                >
                  {buttonLabel}
                </button>
                <p className="mt-3 text-[13px] font-light text-[#c4bcb2]">
                  Fields marked * are required. We will never share your details.
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

