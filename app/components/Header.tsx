"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Search, ShoppingBag, Menu, X, Globe, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from "../context/CartContext";
import { useCurrency, Currency } from "../context/CurrencyContext";

const THEME_RED = "#800000";

const FLAG_MAP: Record<Currency, string> = {
  AED: 'ae',
  AUD: 'au',
  GBP: 'gb',
  EUR: 'eu',
  USD: 'us'
};

const getCurrencyIcon = (curr: Currency) => {
  if (curr === 'EUR') return '/euro-logo.png';
  return `https://cdn.jsdelivr.net/gh/hatscripts/circle-flags@latest/flags/${FLAG_MAP[curr]}.svg`;
};

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [currencyMenuOpen, setCurrencyMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) return null;

  const { count } = useCart();
  const { currency, setCurrency } = useCurrency();

  const currencies: Currency[] = ['AUD', 'GBP', 'EUR', 'USD', 'AED'];

  const handleCurrencyChange = (newCurrency: Currency) => {
    setCurrency(newCurrency);
    setCurrencyMenuOpen(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const NAV_ITEMS = [
    { label: "Artists A-Z", href: "/artists-a-z" },
    { label: "Top 100 Paintings", href: "/top-100" },
    { label: "Our Quality", href: "/our-quality" },
    { label: "Frame & Art Size", href: "/frame-size-art" },
    { label: "About Us", href: "/about-us" },
  ];

  // Prevent background scroll when mobile menu is open
  React.useEffect(() => {
    // Use a robust scroll lock that prevents page jump when disabling scroll
    // Store current scroll position and apply fixed positioning to body.
    let scrollY = 0;
    if (mobileMenuOpen) {
      scrollY = window.scrollY || document.documentElement.scrollTop;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.left = '0';
      document.body.style.right = '0';
      document.documentElement.style.overflow = 'hidden';
    } else {
      // restore
      const top = document.body.style.top;
      if (top) {
        const restoredY = -parseInt(top || '0', 10) || 0;
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.left = '';
        document.body.style.right = '';
        document.documentElement.style.overflow = '';
        window.scrollTo(0, restoredY);
      } else {
        document.documentElement.style.overflow = '';
      }
    }

    return () => {
      const top = document.body.style.top;
      if (top) {
        const restoredY = -parseInt(top || '0', 10) || 0;
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.left = '';
        document.body.style.right = '';
        document.documentElement.style.overflow = '';
        window.scrollTo(0, restoredY);
      } else {
        document.documentElement.style.overflow = '';
      }
    };
  }, [mobileMenuOpen]);

  return (
    <header className="relative z-50 bg-white pt-3 pb-3 md:pt-6 md:pb-4 shadow-sm border-b border-gray-100">
      <div className="w-full px-4 flex flex-col md:flex-row items-center gap-4 md:gap-8 lg:gap-12">
        <Link href="/" className="flex-shrink-0 flex items-center justify-center cursor-pointer pb-2">
          <div className="relative w-80 h-24 sm:w-[500px] sm:h-32 md:w-[500px] md:h-[140px] lg:w-[270px] lg:h-[180px]">
            <Image
              src="/artmasons_logo.webp"
              alt="Art Masons Logo"
              fill
              sizes="(max-width: 1000px) 224px, (max-width: 200px) 288px, 380px"
              className="object-contain object-center"
              priority
              quality={90}
            />
          </div>
        </Link>

        <div className="flex-1 flex flex-col w-full justify-end">
          <div className="flex flex-col md:flex-row items-end gap-4 md:gap-6 relative w-full">
            <div className="flex-1 w-full relative z-20">
              <div className="flex items-center justify-center gap-6 md:gap-16 w-full mb-3 md:mb-5">
                <a
                  href="https://www.bymodern.com.au"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative w-[140px] h-12 sm:w-52 sm:h-16 md:w-72 md:h-20 hover:opacity-80 transition-opacity"
                  aria-label="Visit By Modern"
                >
                  <Image
                    src="/asset/by modern horizontal logo TM (2).png"
                    alt="By Modern"
                    fill
                    className="object-contain"
                    priority
                  />
                </a>
                <a
                  href="https://www.primefront.com.au"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative w-28 h-10 sm:w-40 sm:h-14 md:w-56 md:h-16 hover:opacity-80 transition-opacity"
                  aria-label="Visit Primefront"
                >
                  <Image
                    src="/asset/logos-03_B&W (1) (1).png"
                    alt="Primefront"
                    fill
                    className="object-contain"
                    priority
                  />
                </a>
              </div>
              <form onSubmit={handleSearch}>
                <div
                  className={`flex items-center border rounded-sm overflow-hidden bg-white w-full`}
                  style={{ borderColor: THEME_RED }}
                >
                  <input
                    type="text"
                    placeholder="Search For Paintings"
                    className="w-full px-4 py-2 sm:py-3 outline-none text-base placeholder-gray-400 font-serif text-black"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ color: '#000000' }}
                  />
                  <button
                    type="submit"
                    className="p-3 hover:bg-gray-100 transition-colors cursor-pointer"
                  >
                    <Search size={22} className="text-black" />
                  </button>
                </div>
              </form>
            </div>

            <div className="flex-shrink-0 flex items-center gap-4 sm:gap-6 self-center h-full pb-1">
              <div
                className="w-8 h-8 rounded-full bg-gray-100 relative overflow-hidden shadow-sm border border-gray-200 flex items-center justify-center"
                title={currency === 'AED' ? 'UAE' : currency}
              >
                <img
                  key={`header-flag-${currency}`}
                  src={getCurrencyIcon(currency)}
                  alt={`${currency} flag`}
                  className="w-full h-full block"
                  loading="lazy"
                />
              </div>

              {/* Currency Selector */}
              <div className="relative">
                <button
                  onClick={() => setCurrencyMenuOpen(!currencyMenuOpen)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-sm border border-gray-300 hover:border-[#800000] transition-colors bg-white cursor-pointer"
                  aria-label="Select currency"
                >
                  <div className="relative w-4 h-4 rounded-full overflow-hidden border border-gray-200">
                    <img
                      key={`menu-flag-${currency}`}
                      src={getCurrencyIcon(currency)}
                      alt={currency}
                      className="w-full h-full block"
                      loading="lazy"
                    />
                  </div>
                  <span className="font-serif text-sm font-medium text-black">{currency}</span>
                  <ChevronDown size={14} className="text-gray-600" />
                </button>
                <AnimatePresence>
                  {currencyMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="absolute top-full right-0 mt-2 bg-white border border-gray-200 rounded-sm shadow-lg overflow-hidden z-50 min-w-[100px]"
                    >
                      {currencies.map((curr) => (
                        <button
                          key={curr}
                          onClick={() => handleCurrencyChange(curr)}
                          className={`w-full px-4 py-2 flex items-center gap-3 text-left font-serif text-sm hover:bg-gray-50 transition-colors cursor-pointer ${curr === currency ? 'bg-[#800000] text-white hover:bg-[#600000]' : 'text-black'
                            }`}
                        >
                          <div className="relative w-4 h-4 rounded-full overflow-hidden border border-gray-200 flex-shrink-0">
                            <img
                              src={getCurrencyIcon(curr)}
                              alt={curr}
                              className="w-full h-full block"
                              loading="lazy"
                            />
                          </div>
                          <span>{curr}</span>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Link href="/cart" className="flex items-center gap-2 cursor-pointer hover:opacity-70">
                <div className="relative">
                  <ShoppingBag size={28} color="black" strokeWidth={1.5} />
                  <CartCountBadge count={count} />
                </div>
              </Link>

              <button className="md:hidden text-black cursor-pointer" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                {mobileMenuOpen ? <X color="black" /> : <Menu color="black" />}
              </button>
            </div>
          </div>

          <div className="h-10 hidden md:block"></div>

          {/* Mobile menu: render as overlay to avoid pushing page content */}
          <div className="w-full hidden md:block">
            <nav>
              <ul className="flex flex-col md:flex-row justify-between items-center gap-6 md:gap-0 py-2 font-serif text-base md:text-lg tracking-wide uppercase w-full">
                {NAV_ITEMS.map((item) => (
                  <li
                    key={item.label}
                    className="cursor-pointer text-black hover:text-[#800000] transition-colors relative group whitespace-nowrap"
                  >
                    <Link href={item.href}><span className="lining-nums">{item.label}</span></Link>
                    <span className="absolute left-0 bottom-0 w-0 h-[1px] bg-[#800000] transition-all duration-300 group-hover:w-full"></span>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {typeof document !== 'undefined' && createPortal(
            <AnimatePresence>
              {mobileMenuOpen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="fixed inset-0 z-[9999] bg-white p-6 overflow-auto md:hidden"
                >
                  <div className="flex items-center justify-between mb-6">
                    <Link href="/" onClick={() => setMobileMenuOpen(false)} className="relative w-48 h-14 block">
                      <Image src="/artmasons_logo.webp" alt="Art Masons" fill className="object-contain object-center" />
                    </Link>
                    <button aria-label="Close menu" onClick={() => setMobileMenuOpen(false)} className="p-2 text-black cursor-pointer">
                      <X color="black" />
                    </button>
                  </div>

                  <div className="mb-8 p-4 bg-gray-50 rounded-sm">
                    <p className="text-xs uppercase tracking-widest text-gray-400 mb-3 font-serif">Change Currency</p>
                    <div className="flex flex-wrap gap-2">
                      {currencies.map((curr) => (
                        <button
                          key={curr}
                          onClick={() => handleCurrencyChange(curr)}
                          className={`px-4 py-2 flex items-center gap-2 rounded-sm border transition-all cursor-pointer font-serif text-sm ${curr === currency ? 'bg-[#800000] text-white border-[#800000] shadow-sm' : 'bg-white text-black border-gray-200 hover:border-[#800000]'
                            }`}
                        >
                          <div className="relative w-4 h-4 rounded-full overflow-hidden border border-gray-100 flex-shrink-0">
                            <img
                              src={getCurrencyIcon(curr)}
                              alt={curr}
                              className="w-full h-full block"
                              loading="lazy"
                            />
                          </div>
                          <span>{curr}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <nav>
                    <ul className="flex flex-col gap-4 text-lg font-serif uppercase">
                      {NAV_ITEMS.map((item) => (
                        <li key={item.label} className="py-3 border-b border-gray-100">
                          <Link href={item.href} onClick={() => setMobileMenuOpen(false)} className="block text-black">
                            <span className="lining-nums">{item.label}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </motion.div>
              )}
            </AnimatePresence>,
            document.body
          )}
        </div>
      </div>
    </header>
  );
}

function CartCountBadge({ count }: { count: number }) {
  return (
    <div className="absolute -top-1 -right-1 w-5 h-5">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={count}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.6, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className="absolute inset-0 bg-[#800000] text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-serif"
        >
          {count}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}
