'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Mail, ChevronDown } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { markIntroSeen } from '../lib/introCookie';
import { trackEvent } from '../lib/analytics';

export default function Footer() {
  const pathname = usePathname();
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (pathname?.startsWith('/admin') || pathname === '/opening') return null;

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      setMessage({ type: 'error', text: 'Please enter your email address.' });
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch('/api/subscribe-newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        trackEvent('newsletter_signup', { method: 'footer_form' });
        setMessage({ type: 'success', text: data.message });
        setEmail('');
      } else {
        setMessage({
          type: 'error',
          text: data.error || 'An error occurred. Please try again.',
        });
      }
    } catch {
      setMessage({
        type: 'error',
        text: 'Network error. Please check your connection and try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const exploreLinks = [
    { label: 'Collection', href: '/', dismissIntro: true },
    { label: 'Consultancy', href: '/consultancy' },
    { label: 'PMEO™', href: '/consultancy#pmeo' },
    { label: 'Built Environments', href: '/consultancy#built-environments' },
    { label: 'Case Studies', href: '/consultancy#case-studies' },
    { label: 'Research Library™', href: '/research-library' },
  ];

  const customerServiceLinks = [
    { label: 'FAQs', href: '/faqs' },
    { label: 'Exchange Policy', href: '/return-policy' },
    { label: 'Delivery Information', href: '/delivery-information' },
    { label: 'Privacy Policy', href: '/privacy-policy' },
    { label: 'Terms & Conditions', href: '/terms-conditions' },
    { label: 'Contact Us', href: '/consultancy#contact' },
  ];

  return (
    <footer className="am-site-chrome am-footer bg-[#141414] text-[#e6e0d8]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-12 lg:px-[65px] pt-16 lg:pt-24">
        {/* Desktop & Tablet 4-column top grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 pb-14">
          {/* Column 1: About Art Masons */}
          <div>
            <h4 className="text-[26px] leading-[1.2] font-light text-[#f3e9de] mb-5">
              About Art Masons
            </h4>
            <p className="text-[17px] leading-[1.75] font-light text-[#e6e0d8]">
              Art Masons® is an international art consultancy specialising in Strategic Art
              Integration™ and museum-grade, hand-painted artworks on 100% linen canvas.
            </p>
          </div>

          {/* Column 2: Explore (collapsible on mobile, open on md+) */}
          <div>
            <FooterMobileAccordion title="Explore">
              <ul className="space-y-3.5 text-[16px] font-light">
                {exploreLinks.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      onClick={item.dismissIntro ? () => markIntroSeen() : undefined}
                      className="text-[#e6e0d8] hover:text-white transition-colors duration-150"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </FooterMobileAccordion>
          </div>

          {/* Column 3: Customer Service */}
          <div>
            <FooterMobileAccordion title="Customer Service">
              <ul className="space-y-3.5 text-[16px] font-light">
                {customerServiceLinks.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="text-[#e6e0d8] hover:text-white transition-colors duration-150"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </FooterMobileAccordion>
          </div>

          {/* Column 4: Contact + Shipping + Payment */}
          <div className="space-y-8">
            <FooterMobileAccordion title="Contact">
              <div className="space-y-3.5 text-[16px] font-light">
                <a
                  href="mailto:info@artmasons.com"
                  className="flex items-center gap-3 text-[#e6e0d8] hover:text-white hover:underline transition-colors duration-150"
                >
                  <Mail size={16} strokeWidth={1.4} className="text-[#c9a87a] shrink-0" />
                  <span>info@artmasons.com</span>
                </a>
                <a
                  href="https://wa.me/971561704788"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-[#e6e0d8] hover:text-white transition-colors duration-150"
                >
                  <Image
                    src="/consultancy/figma/footer-whatsapp.png"
                    alt="WhatsApp"
                    width={18}
                    height={18}
                    loading="eager"
                    className="shrink-0"
                  />
                  <span>+971 56 170 4788</span>
                </a>
              </div>
            </FooterMobileAccordion>

            <div>
              <h5 className="am-eyebrow text-[#c9a87a] mb-3">Shipping Partners</h5>
              <div className="flex flex-wrap gap-2">
                {[
                  { src: '/consultancy/figma/footer-dhl.webp', alt: 'DHL' },
                  { src: '/consultancy/figma/footer-fedex.webp', alt: 'FedEx' },
                  { src: '/consultancy/figma/footer-ups.webp', alt: 'UPS' },
                ].map((logo) => (
                  <div
                    key={logo.alt}
                    className="bg-white rounded-[2px] h-[26px] w-[42px] relative overflow-hidden"
                  >
                    <Image
                      src={logo.src}
                      alt={logo.alt}
                      width={42}
                      height={42}
                      loading="eager"
                      className="w-[40px] h-[40px] -mt-[7px] mx-auto object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h5 className="am-eyebrow text-[#c9a87a] mb-3">Secure Online Payment</h5>
              <div className="flex gap-2">
                <div className="bg-white rounded-[2px] h-[26px] w-[42px] flex items-center justify-center">
                  <span className="text-[#1c398e] italic text-[10px] font-semibold">VISA</span>
                </div>
                <div className="bg-white rounded-[2px] h-[26px] w-[42px] flex items-center justify-center">
                  <div className="flex -space-x-1">
                    <span className="w-[11px] h-[11px] rounded-full bg-[#eb001b] block" />
                    <span className="w-[11px] h-[11px] rounded-full bg-[#f79e1b] opacity-90 block" />
                  </div>
                </div>
                <div className="bg-white rounded-[2px] h-[26px] w-[42px] flex items-center justify-center">
                  <span className="text-[#2b7fff] text-[9px] font-medium uppercase">AMEX</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Newsletter Section */}
        <div className="border-t border-[#463e36] py-14 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div>
            <p className="am-eyebrow text-[#c9a87a] mb-3">Newsletter</p>
            <h4 className="text-[28px] sm:text-[32px] leading-[1.2] font-light text-[#f3e9de] mb-2">
              Art, Insight{' '}
              <span className="italic text-[#c9a87a]">&amp;</span> Inspiration
            </h4>
            <p className="text-[16px] font-light text-[#c4bcb2]">
              Subscribe to receive special offers, updates and news.
            </p>
          </div>

          <div className="w-full lg:max-w-[554px]">
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Email address for newsletter
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                placeholder="Your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                className="flex-1 h-[52px] bg-[#34302b] border border-[#7a6f64] rounded-[2px] px-4 text-[16px] font-light text-white placeholder-[#b8ad9f] outline-none focus:border-[#c9a87a] focus:ring-2 focus:ring-[#c9a87a]/20 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="am-btn-gold h-[52px] px-6 sm:px-8 sm:w-[162px] inline-flex items-center justify-center text-center whitespace-nowrap text-[14px] font-semibold uppercase tracking-[0.14em] shrink-0 disabled:opacity-50"
              >
                {isSubmitting ? 'Sending...' : 'Subscribe'}
              </button>
            </form>
            {message && (
              <p
                className={`mt-2.5 text-[14px] ${
                  message.type === 'success' ? 'text-[#c9a87a]' : 'text-[#f28b7d]'
                }`}
              >
                {message.text}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom copyright + social bar */}
      <div className="border-t border-[#463e36]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-12 lg:px-[65px] py-6 sm:pr-20 lg:pr-24 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[14px] text-[#c4bcb2]">
            © {new Date().getFullYear()} Art Masons®. All rights reserved.
          </p>

          <div className="flex items-center gap-4">
            <span className="am-eyebrow text-[#c9a87a]">Follow Us</span>
            <div className="flex items-center gap-4">
              <a
                href="https://instagram.com/Theartmasons"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="hover:opacity-75 transition-opacity"
              >
                <Image
                  src="/consultancy/figma/footer-instagram.png"
                  alt="Instagram"
                  width={22}
                  height={22}
                  loading="eager"
                />
              </a>
              <a
                href="https://wa.me/971561704788"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="hover:opacity-75 transition-opacity"
              >
                <Image
                  src="/consultancy/figma/footer-whatsapp.png"
                  alt="WhatsApp"
                  width={22}
                  height={22}
                  loading="eager"
                />
              </a>
              <a
                href="https://www.tiktok.com/@theartmasons"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                className="hover:opacity-75 transition-opacity"
              >
                <Image
                  src="/consultancy/figma/footer-tiktok.webp"
                  alt="TikTok"
                  width={22}
                  height={22}
                  loading="eager"
                />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterMobileAccordion({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-[#463e36] pb-4 md:border-b-0 md:pb-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="md:hidden w-full flex items-center justify-between py-2 text-left"
      >
        <span className="am-eyebrow text-[#c9a87a]">{title}</span>
        <ChevronDown
          size={16}
          strokeWidth={1.4}
          className={`text-[#c9a87a] transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <h5 className="hidden md:block am-eyebrow text-[#c9a87a] mb-6">{title}</h5>

      <div className={`${open ? 'block pt-3 am-fade-up' : 'hidden'} md:block`}>{children}</div>
    </div>
  );
}
