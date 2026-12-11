'use client';

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Search, ShoppingBag, Menu, X, ChevronDown, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useCurrency, Currency } from '../context/CurrencyContext';

const FLAG_MAP: Record<Currency, string> = {
  AED: 'ae',
  AUD: 'au',
  GBP: 'gb',
  EUR: 'eu',
  USD: 'us',
};

const getCurrencyIcon = (curr: Currency) => {
  if (curr === 'EUR') return '/euro-logo.png';
  return `https://cdn.jsdelivr.net/gh/hatscripts/circle-flags@latest/flags/${FLAG_MAP[curr]}.svg`;
};

const NAV_ITEMS = [
  { label: 'Home', href: '/collections', matchPrefix: '/collections' },
  { label: 'Artists A-Z', href: '/artists-a-z', matchPrefix: '/artists-a-z' },
  { label: 'Top 100 Paintings', href: '/top-100', matchPrefix: '/top-100' },
  { label: 'Our Quality', href: '/our-quality', matchPrefix: '/our-quality' },
  { label: 'Research Library', href: '/research-library', matchPrefix: '/research-library' },
  { label: 'Frame & Art Size', href: '/frame-size-art', matchPrefix: '/frame-size-art' },
  { label: 'About Us', href: '/about-us', matchPrefix: '/about-us' },
  { label: 'Consultancy', href: '/consultancy', matchPrefix: '/consultancy' },
];

export default function Header() {
  const pathname = usePathname();
  const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currencyMenuPath, setCurrencyMenuPath] = useState<string | null>(null);
  const router = useRouter();
  const headerRef = useRef<HTMLElement | null>(null);
  const { count } = useCart();
  const { currency, setCurrency } = useCurrency();

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    const updateHeight = () => {
      const h = Math.round(el.getBoundingClientRect().height);
      if (h > 0) {
        document.documentElement.style.setProperty('--am-header-h', `${h}px`);
      }
    };

    updateHeight();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateHeight);
    ro.observe(el);
    return () => ro.disconnect();
  }, [pathname]);

  const currentPathKey = pathname || '/';
  const mobileMenuOpen = mobileMenuPath === currentPathKey;
  const currencyMenuOpen = currencyMenuPath === currentPathKey;
  const setMobileMenuOpen = (open: boolean) => setMobileMenuPath(open ? currentPathKey : null);
  const setCurrencyMenuOpen = (open: boolean) =>
    setCurrencyMenuPath(open ? currentPathKey : null);

  const currencies: Currency[] = ['AUD', 'GBP', 'EUR', 'USD', 'AED'];

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const scrollY = window.scrollY || document.documentElement.scrollTop;
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.documentElement.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuPath(null);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      const top = document.body.style.top;
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.left = '';
      document.body.style.right = '';
      document.documentElement.style.overflow = '';
      if (top) {
        const restoredY = -parseInt(top || '0', 10) || 0;
        window.scrollTo(0, restoredY);
      }
    };
  }, [mobileMenuOpen]);

  if (pathname?.startsWith('/admin') || pathname === '/' || pathname === '/opening') return null;

  const isNavActive = (matchPrefix: string) => {
    if (!pathname) return false;
    if (matchPrefix === '/collections') return pathname === '/collections';
    if (matchPrefix === '/research-library') {
      return pathname.startsWith('/research-library') || pathname.startsWith('/case-study-');
    }
    return pathname.startsWith(matchPrefix);
  };

  const handleCurrencyChange = (newCurrency: Currency) => {
    setCurrency(newCurrency);
    setCurrencyMenuOpen(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setMobileMenuOpen(false);
      setMobileSearchOpen(false);
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleHomeNavClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header
      ref={headerRef}
      className="am-site-chrome am-header relative z-50 bg-white border-b border-[#f3f4f6] shadow-[0px_1px_2px_-1px_rgba(0,0,0,0.1),0px_1px_3px_0px_rgba(0,0,0,0.1)]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16">
        {/* Desktop layout (1100px+) matching Figma 15:5 */}
        <div className="hidden min-[1100px]:flex items-center gap-8 xl:gap-12 py-5">
          <Link
            href="/"
            data-view-transition="circle"
            onClick={handleHomeNavClick}
            className="shrink-0 block transition-opacity duration-150 hover:opacity-80"
            aria-label="Art Masons Opening Page"
          >
            <div className="relative w-[130px] h-[130px]">
              <Image
                src="/consultancy/figma/wax-seal.webp"
                alt="Art Masons wax seal"
                fill
                sizes="130px"
                className="object-contain"
                priority
              />
            </div>
          </Link>

          <div className="flex-1 self-stretch flex flex-col justify-between pt-3 pb-0.5 min-w-0">
            {/* Top utility row */}
            <div className="flex items-center justify-between gap-6">
              <div className="flex items-center gap-4 shrink-0">
                <span className="text-[14px] font-semibold uppercase tracking-[0.14em] text-[#2e2923] whitespace-nowrap">
                  In partnership with
                </span>
                <span className="w-px h-9 bg-[#e0d8cc]" aria-hidden="true" />
                <a
                  href="https://www.bymodern.com.au"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative w-[98px] h-[37px] block hover:opacity-80 transition-opacity"
                  aria-label="Visit By Modern"
                >
                  <Image
                    src="/consultancy/figma/by-modern.svg"
                    alt="By Modern"
                    fill
                    sizes="98px"
                    className="object-contain"
                    priority
                  />
                </a>
              </div>

              <div className="flex items-center gap-3 flex-1 justify-end max-w-[680px]">
                <form onSubmit={handleSearch} className="flex-1 min-w-[240px] max-w-[537px]">
                  <div className="flex items-center h-[38px] bg-white border border-[#800000] rounded-[4px] overflow-hidden focus-within:ring-2 focus-within:ring-[#c9a87a]/25">
                    <label htmlFor="desktop-painting-search" className="sr-only">
                      Search For Paintings
                    </label>
                    <input
                      id="desktop-painting-search"
                      name="q"
                      type="search"
                      placeholder="Search For Paintings"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full h-full px-3 text-[14px] text-[#1a1a1a] placeholder-[#99a1af] outline-none bg-transparent"
                    />
                    <button
                      type="submit"
                      aria-label="Search paintings"
                      className="px-3 h-full flex items-center justify-center opacity-70 hover:opacity-100 transition-opacity"
                    >
                      <Search size={18} strokeWidth={1.4} className="text-[#1a1a1a]" />
                    </button>
                  </div>
                </form>

                {/* Currency dropdown */}
                <div className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => setCurrencyMenuOpen(!currencyMenuOpen)}
                    className="flex items-center gap-1.5 h-[34px] px-2.5 bg-white border border-[#e5e7eb] hover:border-[#800000] rounded-[4px] transition-colors"
                    aria-label="Select currency"
                    aria-expanded={currencyMenuOpen}
                  >
                    <span className="w-[14px] h-[14px] rounded-full overflow-hidden border border-gray-200 shrink-0 block">
                      <Image
                        src={getCurrencyIcon(currency)}
                        alt={`${currency} flag`}
                        width={14}
                        height={14}
                        className="w-full h-full object-cover block"
                      />
                    </span>
                    <span className="text-[14px] font-medium text-[#364153]">{currency}</span>
                    <ChevronDown size={13} strokeWidth={1.4} className="text-[#364153]" />
                  </button>

                  <AnimatePresence>
                    {currencyMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full mt-2 bg-white border border-[#e0d8cc] rounded-[4px] shadow-lg overflow-hidden z-50 min-w-[112px]"
                      >
                        {currencies.map((curr) => (
                          <button
                            key={curr}
                            type="button"
                            onClick={() => handleCurrencyChange(curr)}
                            className={`w-full px-3 py-2 flex items-center gap-2.5 text-left text-[14px] transition-colors ${
                              curr === currency
                                ? 'bg-[#800000] text-white'
                                : 'text-[#1a1a1a] hover:bg-[#f8f4ee]'
                            }`}
                          >
                            <span className="w-4 h-4 rounded-full overflow-hidden border border-gray-200 shrink-0 block">
                              <Image
                                src={getCurrencyIcon(curr)}
                                alt={curr}
                                width={16}
                                height={16}
                                className="w-full h-full object-cover block"
                              />
                            </span>
                            <span>{curr}</span>
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Cart */}
                <Link
                  href="/cart"
                  aria-label={`Shopping cart with ${count} items`}
                  className="relative p-1.5 hover:opacity-70 transition-opacity shrink-0"
                >
                  <ShoppingBag size={24} strokeWidth={1.4} className="text-[#1a1a1a]" />
                  <CartCountBadge count={count} />
                </Link>
              </div>
            </div>

            {/* Primary navigation bar */}
            <nav aria-label="Main navigation">
              <ul className="flex items-center justify-between gap-3 xl:gap-4">
                {NAV_ITEMS.map((item, index) => {
                  const active = isNavActive(item.matchPrefix);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={item.href === '/' ? handleHomeNavClick : undefined}
                        data-active={active}
                        data-nav-index={index}
                        className="am-nav-link inline-block py-1 text-[14.5px] min-[1220px]:text-[15.5px] min-[1340px]:text-[17px] min-[1420px]:text-[18px] font-light uppercase tracking-[0.025em] whitespace-nowrap"
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </div>

        {/* Tablet & Mobile header (<1100px) */}
        <div className="min-[1100px]:hidden">
          <div className="flex items-center justify-between py-2.5 border-b border-[#e0d8cc]">
            <span className="text-[11px] sm:text-[12px] font-semibold uppercase tracking-[0.14em] text-[#2e2923]">
              In partnership with
            </span>
            <a
              href="https://www.bymodern.com.au"
              target="_blank"
              rel="noopener noreferrer"
              className="relative w-[78px] h-[28px] block"
              aria-label="Visit By Modern"
            >
              <Image
                src="/consultancy/figma/by-modern.svg"
                alt="By Modern"
                fill
                sizes="78px"
                className="object-contain"
              />
            </a>
          </div>

          <div className="flex items-center justify-between py-3 gap-3">
            <Link
              href="/"
              data-view-transition="circle"
              onClick={handleHomeNavClick}
              className="relative w-[56px] h-[54px] sm:w-[68px] sm:h-[66px] shrink-0 block"
              aria-label="Art Masons Opening Page"
            >
              <Image
                src="/consultancy/figma/wax-seal.webp"
                alt="Art Masons wax seal"
                fill
                sizes="68px"
                className="object-contain"
                priority
              />
            </Link>

            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                aria-label="Toggle search"
                aria-expanded={mobileSearchOpen}
                onClick={() => setMobileSearchOpen((prev) => !prev)}
                className="w-11 h-11 flex items-center justify-center text-[#1a1a1a] hover:opacity-70 transition-opacity"
              >
                <Search size={21} strokeWidth={1.4} />
              </button>

              <Link
                href="/cart"
                aria-label={`Shopping cart with ${count} items`}
                className="relative w-11 h-11 flex items-center justify-center text-[#1a1a1a] hover:opacity-70 transition-opacity"
              >
                <ShoppingBag size={22} strokeWidth={1.4} />
                <CartCountBadge count={count} mobile />
              </Link>

              <button
                type="button"
                aria-label="Open menu"
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen(true)}
                className="w-11 h-11 flex items-center justify-center text-[#1a1a1a] hover:opacity-70 transition-opacity"
              >
                <Menu size={23} strokeWidth={1.4} />
              </button>
            </div>
          </div>

          <AnimatePresence>
            {mobileSearchOpen && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleSearch}
                className="pb-3 overflow-hidden"
              >
                <div className="flex items-center h-[42px] bg-white border border-[#800000] rounded-[4px] overflow-hidden">
                  <label htmlFor="mobile-inline-search" className="sr-only">
                    Search For Paintings
                  </label>
                  <input
                    id="mobile-inline-search"
                    type="search"
                    placeholder="Search For Paintings"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-full px-3 text-[15px] text-[#1a1a1a] placeholder-[#99a1af] outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Submit search"
                    className="px-3 h-full flex items-center justify-center text-[#1a1a1a]"
                  >
                    <Search size={18} strokeWidth={1.4} />
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Full-screen Tablet / Mobile Navigation Overlay (Figma 1:7489 / 1:7626) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="am-header fixed inset-0 z-[10005] bg-white overflow-y-auto min-[1100px]:hidden"
                role="dialog"
                aria-modal="true"
                aria-label="Site navigation menu"
              >
                <div className="max-w-[834px] mx-auto px-5 sm:px-12 pb-12">
                  {/* Top partnership strip */}
                  <div className="flex items-center justify-between py-3 border-b border-[#e0d8cc]">
                    <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#2e2923]">
                      In partnership with
                    </span>
                    <a
                      href="https://www.bymodern.com.au"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative w-[84px] h-[30px] block"
                      aria-label="Visit By Modern"
                    >
                      <Image
                        src="/consultancy/figma/by-modern.svg"
                        alt="By Modern"
                        fill
                        sizes="84px"
                        className="object-contain"
                      />
                    </a>
                  </div>

                  {/* Overlay header row */}
                  <div className="flex items-center justify-between py-4">
                    <Link
                      href="/"
                      data-view-transition="circle"
                      onClick={handleHomeNavClick}
                      className="relative w-[64px] h-[62px] block"
                      aria-label="Art Masons Opening Page"
                    >
                      <Image
                        src="/consultancy/figma/wax-seal.webp"
                        alt="Art Masons"
                        fill
                        sizes="64px"
                        className="object-contain"
                      />
                    </Link>

                    <div className="flex items-center gap-2">
                      <Link
                        href="/cart"
                        onClick={() => setMobileMenuOpen(false)}
                        aria-label="Cart"
                        className="relative w-11 h-11 flex items-center justify-center text-[#1a1a1a]"
                      >
                        <ShoppingBag size={22} strokeWidth={1.4} />
                        <CartCountBadge count={count} mobile />
                      </Link>
                      <button
                        type="button"
                        aria-label="Close menu"
                        onClick={() => setMobileMenuOpen(false)}
                        className="w-11 h-11 flex items-center justify-center text-[#1a1a1a]"
                      >
                        <X size={24} strokeWidth={1.4} />
                      </button>
                    </div>
                  </div>

                  {/* Search inside menu */}
                  <form onSubmit={handleSearch} className="mb-8">
                    <div className="flex items-center h-[46px] bg-white border border-[#800000] rounded-[4px] overflow-hidden">
                      <label htmlFor="drawer-painting-search" className="sr-only">
                        Search For Paintings
                      </label>
                      <input
                        id="drawer-painting-search"
                        type="search"
                        placeholder="Search For Paintings"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full h-full px-4 text-[16px] text-[#1a1a1a] placeholder-[#99a1af] outline-none"
                      />
                      <button
                        type="submit"
                        aria-label="Search paintings"
                        className="px-4 h-full flex items-center justify-center text-[#1a1a1a]"
                      >
                        <Search size={19} strokeWidth={1.4} />
                      </button>
                    </div>
                  </form>

                  {/* Nav links list */}
                  <nav aria-label="Mobile menu links" className="mb-10">
                    <ul className="divide-y divide-[#e0d8cc] border-t border-b border-[#e0d8cc]">
                      {NAV_ITEMS.map((item, index) => {
                        const active = isNavActive(item.matchPrefix);
                        return (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              data-nav-index={index}
                              data-active={active}
                              onClick={
                                item.href === '/'
                                  ? handleHomeNavClick
                                  : () => setMobileMenuOpen(false)
                              }
                              className={`flex items-center justify-between py-4 text-[18px] font-light uppercase tracking-[0.04em] transition-colors ${
                                active ? 'text-[#800000] font-normal' : 'text-[#1a1a1a]'
                              }`}
                            >
                              <span>{item.label}</span>
                              <ChevronRight
                                size={18}
                                strokeWidth={1.4}
                                className={active ? 'text-[#800000]' : 'text-[#8a6537]'}
                              />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </nav>

                  {/* Currency section */}
                  <div>
                    <p className="am-eyebrow text-[#8a6537] mb-4">Currency</p>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                      {currencies.map((curr) => {
                        const selected = curr === currency;
                        return (
                          <button
                            key={curr}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => handleCurrencyChange(curr)}
                            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-[2px] border text-[14px] transition-colors ${
                              selected
                                ? 'bg-[#800000] text-white border-[#800000]'
                                : 'bg-white text-[#1a1a1a] border-[#e0d8cc] hover:border-[#800000]'
                            }`}
                          >
                            <span className="w-4 h-4 rounded-full overflow-hidden border border-black/10 shrink-0 block">
                              <Image
                                src={getCurrencyIcon(curr)}
                                alt={curr}
                                width={16}
                                height={16}
                                className="w-full h-full object-cover block"
                              />
                            </span>
                            <span>{curr}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </header>
  );
}

function CartCountBadge({ count, mobile = false }: { count: number; mobile?: boolean }) {
  return (
    <div className={`absolute ${mobile ? 'top-1 right-1' : '-top-1 -right-1'} w-4 h-4`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={count}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.6, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className="absolute inset-0 bg-[#800000] text-white text-[11px] leading-none rounded-full flex items-center justify-center font-medium"
        >
          {count}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}
