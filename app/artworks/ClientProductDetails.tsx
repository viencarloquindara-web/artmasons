'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ShoppingCart,
  ShoppingBag,
  Palette,
  Phone,
  Star,
  Info,
  BadgeDollarSign
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import FrameSelection from '../components/FrameSelection';
import { type CartItem, useCart } from '../context/CartContext';
import type { Artwork } from '../../data/artworks';
import { getArtworkSlug } from '../hooks/useArtworks';
import { useToast } from '../context/ToastContext';
import QuoteRequestModal from '../components/QuoteRequestModal';
import { useCurrency } from '../context/CurrencyContext';

type ArtworkOption = NonNullable<Artwork['options']>[number];

const calculateFramePriceAED = (width: number, height: number): number => {
  const lcm = (width + height) * 2;
  let rate = 0;
  
  if (lcm <= 250) {
    rate = 0.90;
  } else if (lcm <= 350) {
    rate = 0.95;
  } else if (lcm <= 450) {
    rate = 1.00;
  } else {
    rate = 1.05;
  }
  
  const baseFramePrice = lcm * rate;
  const totalFramePriceAUD = baseFramePrice * 1.30; // + 30% margin (GST handled at checkout)
  
  // Convert AUD to AED (1 AED = 0.41 AUD)
  return totalFramePriceAUD / 0.41;
};
const FRAME_OPTIONS = [
  "Matte Black",
  "Matte White",
  "Metallic Champagne",
  "Raw Oak",
  "Unframed"
];

type ConflictState = {
  existing: CartItem;
  newItem: CartItem;
};

export default function ClientProductDetails({
  artwork,
  slug,
  similarArtworks = [],
}: {
  artwork: Artwork;
  slug: string;
  similarArtworks?: (Artwork & { _slug?: string })[];
}) {
  const [selectedOption, setSelectedOption] = useState<ArtworkOption>(
    (artwork.options && artwork.options.length > 0 && artwork.options[0]) || (() => {
      // Parse sellingDimensions to get width/height instead of hardcoded defaults
      const dims = (artwork.sellingDimensions || '').split('x').map(d => parseFloat(d.trim()));
      const w = dims.length === 2 && !isNaN(dims[0]) ? dims[0] : 0;
      const h = dims.length === 2 && !isNaN(dims[1]) ? dims[1] : 0;
      return {
        id: 'opt-default',
        width: w,
        height: h,
        price: artwork.basePrice || artwork.price || 0,
        label: 'Original Size'
      };
    })()
  );
  const [quantity, setQuantity] = useState(1);
  const [imageIsPortrait, setImageIsPortrait] = useState<boolean | null>(null);
  const [selectedFrame, setSelectedFrame] = useState<string>("Matte Black");
  const { formatPrice, currency } = useCurrency();

  const framePrice = useMemo(() => {
    if (selectedFrame === "Unframed") return 0;
    return calculateFramePriceAED(selectedOption.width, selectedOption.height);
  }, [selectedFrame, selectedOption]);

  const optionIsPortrait = useMemo(() => selectedOption.width < selectedOption.height, [selectedOption.width, selectedOption.height]);
  const isPortrait = imageIsPortrait ?? optionIsPortrait;

  const availableOptions = (artwork.options && artwork.options.length > 0) ? artwork.options : [selectedOption];
  const { addItem, items: cartItems } = useCart();
  const { addToast } = useToast();
  const [conflictItem, setConflictItem] = useState<ConflictState | null>(null);
  const [showConflictModal, setShowConflictModal] = useState(false);
  const [showQuoteModal, setShowQuoteModal] = useState(false);

  // 270cm business rule: artworks exceeding 270cm require custom quotation
  const selectedExceeds270 = selectedOption.width > 270 || selectedOption.height > 270;
  const optionExceeds270 = (opt: ArtworkOption) => opt.width > 270 || opt.height > 270;
  const optionExceeds267 = (opt: ArtworkOption) => (opt.width > 267 || opt.height > 267) && !optionExceeds270(opt);
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">

      {/* LEFT: Image */}
      <div className="w-full">
        <div className="bg-transparent border border-gray-200 p-0 flex items-center justify-center relative group">
          {/* Dynamic aspect container: portrait or landscape to avoid white bars */}
          <div className={`relative w-full ${isPortrait ? 'aspect-[3/4]' : 'aspect-[4/3]'} max-h-[70vh]`}>
            <div className="absolute inset-0 flex items-center justify-center">
              <Image
                src={artwork.image}
                alt={artwork.name}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                onLoadingComplete={(img) => {
                  if (img && img.naturalWidth && img.naturalHeight) {
                    setImageIsPortrait(img.naturalWidth < img.naturalHeight);
                  }
                }}
                className="object-contain w-full h-full max-h-[70vh] shadow-xl"
                style={{ aspectRatio: isPortrait ? '3/4' : '4/3' }}
                priority
                quality={90}
              />
            </div>

            {/* Museum Quality Diagonal Ribbon */}
            <div className="absolute top-0 left-0 w-32 md:w-48 h-32 md:h-48 overflow-hidden pointer-events-none">
              <div className="absolute -left-12 md:-left-20 top-6 md:top-10 transform -rotate-45 bg-[#800000] text-white px-16 md:px-24 py-1.5 md:py-2.5 font-serif text-[9px] md:text-xs font-bold uppercase tracking-wide shadow-xl whitespace-nowrap flex items-center justify-center gap-2">
                <span>Museum</span>
                <span>Quality</span>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Info Below Image */}
        <div className="mt-4 md:mt-6 space-y-3 md:space-y-4">
          <div className="bg-gray-50 border border-gray-200 p-4 md:p-5">
            <h3 className="font-serif text-lg md:text-xl font-bold text-[#800000] mb-2 md:mb-3 uppercase">About This Artwork</h3>
            <div className="space-y-1.5 text-sm md:text-base text-gray-700 font-serif">
              <p>
                <span className="font-bold text-gray-900">Artist:</span>{' '}
                {artwork.artist}
                {artwork.artistLifespan ? ` (${artwork.artistLifespan})` : ''}
              </p>
              <p>
                <span className="font-bold text-gray-900">Year:</span>{' '}
                {artwork.year ?? 'Unknown'}
              </p>
              <p>
                <span className="font-bold text-gray-900">Size:</span>{' '}
                {artwork.options?.[0] ? `${artwork.options[0].width} x ${artwork.options[0].height} cm` : (artwork.originalDimensions ?? (selectedOption ? `${selectedOption.width} x ${selectedOption.height} cm` : 'Varies'))}
              </p>
              {artwork.location && (
                <p>
                  <span className="font-bold text-gray-900">Museum:</span>{' '}
                  {artwork.location}
                </p>
              )}
              {artwork.hammerPrice && (
                <div className="mt-3 pt-3 border-t border-[#800000]/20 bg-gradient-to-r from-[#800000]/10 to-[#800000]/20 -mx-4 md:-mx-5 px-4 md:px-5 py-3">
                  <p className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-[#800000] uppercase text-xs tracking-wide">Est Valuation</span>
                  </p>
                  <p className="text-2xl font-bold text-[#800000] font-serif">{artwork.hammerPrice}</p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-[#800000] text-white p-4 md:p-5">
            <h3 className="font-serif text-lg md:text-xl font-bold mb-2 md:mb-3 uppercase">Art Masons Assurance</h3>
            <ul className="space-y-1.5 text-sm md:text-base font-serif">
              <li className="flex items-center gap-2">
                <Star size={12} className="flex-shrink-0" fill="white" />
                100% Hand-Painted by Master Artists
              </li>
              <li className="flex items-center gap-2">
                <Star size={12} className="flex-shrink-0" fill="white" />
                Premium Linen Canvas & Oil Paints
              </li>
              <li className="flex items-center gap-2">
                <Star size={12} className="flex-shrink-0" fill="white" />
                Museum-Quality Reproduction
              </li>
              <li className="flex items-center gap-2">
                <Star size={12} className="flex-shrink-0" fill="white" />
                International Academic Training
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* RIGHT: Product Details & Cart */}
      <div className="w-full space-y-4 md:space-y-6">

        {/* Title & Artist */}
        <div className="border-b border-gray-200 pb-4 md:pb-5">
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-[#800000] mb-1.5">
            {artwork.name}
          </h1>
          <p className="font-serif text-xl md:text-2xl text-gray-600 italic mb-1">
            {artwork.artist}, {artwork.year}
          </p>
          {artwork.artistLifespan && (
            <p className="font-serif text-sm text-gray-500">
              ({artwork.artistLifespan})
            </p>
          )}
        </div>

        {/* Pricing Section */}
        {/* <div className="bg-gray-50 border border-gray-200 p-4 md:p-5">
          <div className="flex items-baseline gap-2 mb-1">
            <span className="font-serif text-4xl md:text-5xl font-bold text-[#800000] inline-flex items-end">
              {formatPrice(selectedOption.price)}
            </span>
          </div>
          <p className="text-sm md:text-sm text-gray-500 font-serif uppercase tracking-wide">
            Hand-painted on linen canvas
          </p>
          {artwork.hammerPrice && (
            <div className="mt-4 pt-4 border-t border-amber-200">
              <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-300 p-3 rounded">
                <div className="flex items-center gap-2 mb-1.5">
                  <BadgeDollarSign size={14} className="text-amber-600" />
                  <p className="text-xs text-amber-900 font-bold uppercase tracking-wide">Original Artwork Value</p>
                </div>
                <p className="text-2xl md:text-3xl font-bold text-amber-700 font-serif">{artwork.hammerPrice}</p>
                <p className="text-xs text-amber-800 mt-1 italic">Estimated market value of the original masterpiece</p>
              </div>
            </div>
          )}
        </div> */}

        {/* Size Selection */}
        <div>
          <h3 className="font-serif text-lg md:text-xl font-bold text-gray-900 mb-3 uppercase">Select Canvas Size</h3>
          <div className="space-y-2 md:space-y-3">
            {availableOptions.map((option, index) => (
              <label
                key={option.id}
                className={`
                  flex items-center justify-between p-3 md:p-4 border cursor-pointer transition-all duration-200
                  ${selectedOption.id === option.id
                    ? 'border-[#800000] bg-red-50 shadow-sm'
                    : 'border-gray-200 hover:border-gray-400 bg-white'
                  }
                `}
              >
                <div className="flex items-center gap-3">
                  <div className={`
                    w-4 h-4 md:w-5 md:h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0
                    ${selectedOption.id === option.id ? 'border-[#800000]' : 'border-gray-300'}
                  `}>
                    {selectedOption.id === option.id && (
                      <div className="w-2 h-2 md:w-3 md:h-3 rounded-full bg-[#800000]" />
                    )}
                  </div>
                  <div className="font-serif">
                    <div className="text-base md:text-lg font-bold text-gray-900">
                      {option.width.toFixed(1)} x {option.height.toFixed(1)} cm
                    </div>
                    {index === 0 && (
                      <span className="text-sm md:text-sm text-gray-500 italic">{option.label || 'Original Size'}</span>
                    )}
                    {index > 0 && option.label && (
                      <span className="text-sm md:text-sm text-gray-500 italic">{option.label}</span>
                    )}
                    {optionExceeds267(option) && (
                      <span className="text-xs text-amber-600 block mt-0.5">Frame will include a join</span>
                    )}
                  </div>
                </div>
                <span className="font-serif font-bold text-base md:text-lg inline-flex items-end">
                  {optionExceeds270(option)
                    ? <span className="text-red-700 text-sm">Custom Quote</span>
                    : <span className="text-gray-800">{formatPrice(option.price)}</span>
                  }
                </span>

                <input
                  type="radio"
                  name="size"
                  value={option.id}
                  checked={selectedOption.id === option.id}
                  onChange={() => setSelectedOption(option)}
                  className="hidden"
                />
              </label>
            ))}
          </div>

          {/* Custom Size Note */}
          <div className="mt-3 flex items-start gap-2 text-sm md:text-sm text-gray-600 font-serif border border-gray-200 p-2.5 md:p-3 bg-gray-50 mb-6">
            <Info size={12} className="flex-shrink-0 mt-0.5" />
            <p>
              Need a custom size? <a href="mailto:info@artmasons.com" className="text-[#800000] hover:underline font-normal cursor-pointer">Contact us</a> for personalized dimensions.
            </p>
          </div>
        </div>

        {/* Frame Selection */}
        <div className="mb-6">
          <h3 className="font-serif text-lg md:text-xl font-bold text-gray-900 mb-3 uppercase">Select Frame Option</h3>
          <div className="relative">
            <select
              value={selectedFrame}
              onChange={(e) => setSelectedFrame(e.target.value)}
              className="w-full p-3 md:p-4 border border-gray-300 font-serif text-base md:text-lg text-gray-900 focus:outline-none focus:border-[#800000] appearance-none bg-white cursor-pointer"
            >
              {FRAME_OPTIONS.map(opt => {
                const isSelected = selectedFrame === opt;
                // Pre-calculate what this option's price would be for the dropdown display
                let displayPriceText = "";
                if (opt !== "Unframed") {
                  const optPrice = calculateFramePriceAED(selectedOption.width, selectedOption.height);
                  if (optPrice > 0) {
                    displayPriceText = ` (+${formatPrice(optPrice)})`;
                  }
                }
                return (
                  <option key={opt} value={opt}>
                    {opt}{displayPriceText}
                  </option>
                );
              })}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
              <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
                <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
              </svg>
            </div>
          </div>
          {selectedFrame !== "Unframed" && (
            <div className="mt-3 p-3 bg-gray-50 border border-gray-200">
              <p className="text-sm md:text-base text-gray-700 font-serif italic flex items-start gap-2">
                <Info size={16} className="text-[#800000] flex-shrink-0 mt-0.5" />
                <span>Frame price includes <span className="font-bold">stretching, framing, delivery and installation</span>.</span>
              </p>
            </div>
          )}
          <FrameSelection />
        </div>

        {/* Quantity Selector */}
        <div>
          <h3 className="font-serif text-lg md:text-xl font-bold text-gray-900 mb-3 uppercase">Quantity</h3>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-9 h-9 md:w-10 md:h-10 border border-gray-300 hover:border-[#800000] flex items-center justify-center font-bold text-xl md:text-2xl transition-colors cursor-pointer"
            >
              -
            </button>
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-16 md:w-20 h-9 md:h-10 border border-gray-300 text-center font-serif font-bold text-lg md:text-xl outline-none focus:border-[#800000]"
              min="1"
            />
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="w-9 h-9 md:w-10 md:h-10 border border-gray-300 hover:border-[#800000] flex items-center justify-center font-bold text-xl md:text-2xl transition-colors cursor-pointer"
            >
              +
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3 pt-3 border-t border-gray-200">
          {selectedExceeds270 ? (
            /* Size exceeds 270cm — show quote request instead of add to cart */
            <>
              <div className="bg-red-50 border border-red-200 p-4 text-center font-serif">
                <p className="text-red-800 font-bold text-base mb-1">Custom Quotation Required</p>
                <p className="text-red-700 text-sm">This size exceeds 270cm and requires a custom quote for framing and pricing.</p>
              </div>
              <button
                onClick={() => setShowQuoteModal(true)}
                className="w-full bg-[#800000] hover:bg-[#600000] text-white font-serif font-bold text-base md:text-lg py-3 md:py-3.5 px-4 transition-colors flex items-center justify-center gap-2 shadow-md uppercase tracking-wide cursor-pointer"
              >
                Request Custom Quote
              </button>
            </>
          ) : (
            /* Normal purchaseable size */
            <>
              <button
                onClick={() => {
                  const baseId = slug;
                  const existing = cartItems.find((p) => {
                    const parts = String(p.id).split('-');
                    return parts[0] === baseId;
                  });

                  const itemId = `${slug}-${selectedOption.id}-${selectedFrame.replace(/\s+/g, '-')}`;
                  const newItem = {
                    id: itemId,
                    title: artwork.name,
                    artist: artwork.artist,
                    image: artwork.image,
                    option: selectedOption,
                    frameOption: selectedFrame,
                    framePrice: framePrice,
                    size: `${selectedOption.width} x ${selectedOption.height} cm`,
                    dimensions: `${selectedOption.width} x ${selectedOption.height} cm`,
                    price: selectedOption.price,
                    quantity,
                  };

                  // If a product with same base id exists but different option/frame, prompt user
                  if (existing && (existing.option?.id !== selectedOption.id || existing.frameOption !== selectedFrame)) {
                    setConflictItem({ existing, newItem: newItem as CartItem });
                    setShowConflictModal(true);
                    return;
                  }

                  addItem(newItem as CartItem);
                  addToast(`${artwork.name} added to cart`, 'success');
                }}
                className="w-full bg-[#800000] hover:bg-[#600000] text-white font-serif font-bold text-base md:text-lg py-3 md:py-3.5 px-4 transition-colors flex items-center justify-center gap-2 shadow-md uppercase tracking-wide cursor-pointer"
              >
                <ShoppingCart size={18} />
                <span className="inline-flex items-end">
                  Add to Cart -
                  &nbsp;
                  {formatPrice(selectedOption.price + framePrice)}
                </span>
              </button>

              <button
                onClick={() => setShowQuoteModal(true)}
                className="w-full bg-white border border-[#800000] text-[#800000] hover:bg-red-50 font-serif font-bold text-base md:text-lg py-3 md:py-3.5 px-4 transition-colors uppercase tracking-wide cursor-pointer"
              >
                Request Custom Size Quote
              </button>
            </>
          )}

          <div className="flex items-center justify-center gap-2 text-sm md:text-base text-gray-600 font-serif pt-1">
            <Phone size={14} />
            <span className="text-center">Need Help? <a href="https://wa.me/971561704788" target="_blank" rel="noopener noreferrer" className="text-[#800000] font-bold hover:underline inline-flex items-center gap-1 cursor-pointer">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
              </svg>
              +971 56 170 4788
            </a></span>
          </div>
        </div>

        {/* Trust Badges */}
        {/* <div className="grid grid-cols-2 gap-3 pt-4">
          <div className="flex items-center gap-2 p-3 bg-gray-50 border border-gray-200">
            <ShoppingBag size={20} className="text-[#800000] flex-shrink-0" />
            <div className="font-serif text-sm md:text-sm">
              <p className="font-bold text-gray-900 leading-tight">Secure Checkout</p>
              <p className="text-gray-600 leading-tight">Safe & Protected</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-3 bg-gray-50 border border-gray-200">
            <Palette size={20} className="text-[#800000] flex-shrink-0" />
            <div className="font-serif text-sm md:text-sm">
              <p className="font-bold text-gray-900 leading-tight">Handmade</p>
              <p className="text-gray-600 leading-tight">By Master Artists</p>
            </div>
          </div>
        </div> */}
      </div>
      <AnimatePresence>
        {showConflictModal && conflictItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40"
          >
            <motion.div
              initial={{ y: 12, scale: 0.98, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 12, scale: 0.98, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="bg-white rounded-lg p-6 max-w-lg w-full mx-4"
            >
              <h3 className="font-serif text-lg font-bold mb-2">Product already in cart</h3>
              <p className="text-sm text-gray-700 mb-4">You already have this artwork in a different size/option. How would you like to add the new selection?</p>
              <div className="space-y-3">
                <button
                  onClick={() => {
                    addItem(conflictItem.newItem, { merge: 'replace' });
                    addToast(`${conflictItem.newItem.title} merged into existing item`, 'success');
                    setShowConflictModal(false);
                  }}
                  className="w-full bg-[#800000] text-white px-4 py-3 rounded-md font-bold cursor-pointer"
                >
                  Replace existing option & increase quantity
                </button>

                <button
                  onClick={() => {
                    addItem(conflictItem.newItem, { merge: 'separate' });
                    addToast(`${conflictItem.newItem.title} added as separate item`, 'success');
                    setShowConflictModal(false);
                  }}
                  className="w-full bg-white border border-gray-300 text-[#800000] px-4 py-3 rounded-md font-bold cursor-pointer"
                >
                  Add as separate line item
                </button>

                <button onClick={() => setShowConflictModal(false)} className="w-full text-gray-700 underline cursor-pointer">Cancel</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quote Request Modal */}
      <QuoteRequestModal
        open={showQuoteModal}
        onClose={() => setShowQuoteModal(false)}
        artworkTitle={artwork.name}
        artworkArtist={artwork.artist}
      />

      {similarArtworks.length > 0 && (
        <div className="lg:col-span-2 mt-12">
          <h3 className="font-serif text-2xl md:text-3xl font-bold text-[#800000] mb-5 uppercase text-center">
            Similar paintings by {artwork.artist}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5 w-full justify-center">
            {similarArtworks.map((item) => {
              const itemSlug = item._slug || getArtworkSlug(item);
              const displayPrice = item.basePrice ?? item.options?.[0]?.price ?? 0;

              return (
                <Link
                  key={itemSlug}
                  href={`/artworks/${itemSlug}`}
                  className="group block bg-white border border-gray-200 hover:border-[#800000] transition-colors shadow-sm rounded-md overflow-hidden cursor-pointer"
                >
                  <div className="relative w-full h-56 md:h-52 overflow-hidden">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 100vw"
                      style={{ aspectRatio: '4/3' }}
                      loading="lazy"
                    />
                  </div>
                  <div className="p-3 space-y-1">
                    <p className="font-serif text-xs text-gray-600 uppercase tracking-wide">{item.artist}</p>
                    <p className="font-serif text-base font-bold text-gray-900 leading-snug line-clamp-2">{item.name}</p>
                    <p className="font-serif text-xs text-gray-500">{item.year ?? 'Year unknown'}</p>
                    <p className="font-serif text-lg md:text-xl font-bold text-[#800000]">
                      {formatPrice(displayPrice)}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
