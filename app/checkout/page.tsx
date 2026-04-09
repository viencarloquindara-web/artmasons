"use client";

import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useCurrency } from '../context/CurrencyContext';
import { useToast } from '../context/ToastContext';
import Link from 'next/link';
import { ArrowRight, Lock, ShoppingBag } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import { useRouter } from 'next/navigation';
import StripePaymentModal from './StripePaymentModal';


export default function CheckoutPage() {
  const { items, subtotal } = useCart();
  const { formatPrice, currency } = useCurrency();
  const { addToast } = useToast();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [paymentIntentId, setPaymentIntentId] = useState<string | null>(null);

  // Calculate tax (10% GST for AUD, 5% for rest)
  const isAUD = currency === 'AUD';
  const taxRate = isAUD ? 0.10 : 0.05;
  const taxLabel = isAUD ? 'Tax (10% GST):' : 'Tax (5%):';
  const tax = subtotal * taxRate;
  const total = subtotal + tax;

  // Determine delivery type automatically based on framing selections
  const hasFramedItems = items.some(item => item.frameOption && item.frameOption !== "Unframed");
  const deliveryType = hasFramedItems ? 'local' : 'home';

  // 13) Customer Details
  const [customerDetails, setCustomerDetails] = useState({
    firstName: '',
    lastName: '',
    email: '',
    mobileNumber: '',
  });

  // Home Delivery Fields
  const [homeDelivery, setHomeDelivery] = useState({
    country: '',
    city: '',
    road: '',
    buildingName: '',
    apartmentVilla: '',
    area: '',
    postalCode: '',
  });

  // 14) Delivery Address Fields
  const [localDeliveryAddress, setLocalDeliveryAddress] = useState({
    fullName: '',
    phoneNumber: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    stateRegion: '',
    postalCode: '',
    country: '',
    deliveryInstructions: ''
  });

  const handleCustomerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomerDetails({ ...customerDetails, [e.target.name]: e.target.value });
  };

  const handleHomeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setHomeDelivery({ ...homeDelivery, [e.target.name]: e.target.value });
  };

  const handleLocalChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setLocalDeliveryAddress({ ...localDeliveryAddress, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!customerDetails.firstName || !customerDetails.lastName || !customerDetails.email || items.length === 0) {
      addToast('Please provide your name, email and at least one cart item', 'error');
      return;
    }

    let compiledAddress = '';
    let customerPhone = customerDetails.mobileNumber;

    if (deliveryType === 'home') {
      compiledAddress = `HOME DELIVERY:
Country: ${homeDelivery.country}
City: ${homeDelivery.city}
Road: ${homeDelivery.road}
Building: ${homeDelivery.buildingName}
Apartment/Villa: ${homeDelivery.apartmentVilla}
Area: ${homeDelivery.area}
ZIP: ${homeDelivery.postalCode}`;
    } else {
      customerPhone = customerDetails.mobileNumber; // Still use customer's mobile as primary? Or framer's? Usually stripes needs customer phone.
      // We can append framer contact to address.
      compiledAddress = `DELIVERY ADDRESS:
Full Name: ${localDeliveryAddress.fullName}
Phone: ${localDeliveryAddress.phoneNumber}
Address Line 1: ${localDeliveryAddress.addressLine1}
Address Line 2: ${localDeliveryAddress.addressLine2}
City: ${localDeliveryAddress.city}
State/Region: ${localDeliveryAddress.stateRegion}
ZIP: ${localDeliveryAddress.postalCode}
Country: ${localDeliveryAddress.country}
Instructions: ${localDeliveryAddress.deliveryInstructions}`;
    }

    setLoading(true);
    try {
      // Apply correct tax to items based on currency context
      const itemsWithConditionalTax = items.map((it) => {
        const itemSubtotal = it.price * it.quantity;
        const itemTaxRate = isAUD ? 0.10 : 0.05;
        const itemTax = itemSubtotal * itemTaxRate;
        const itemTotal = itemSubtotal + itemTax;
        const priceWithTax = itemTotal / it.quantity;

        return {
          title: it.title,
          price: priceWithTax,
          quantity: it.quantity,
          currency: it.currency || 'aed',
          size: it.size || it.dimensions || undefined,
          dimensions: it.dimensions || undefined,
        };
      });

      const payload = {
        items: itemsWithConditionalTax,
        customer: {
          name: `${customerDetails.firstName} ${customerDetails.lastName}`,
          email: customerDetails.email,
          address: compiledAddress,
          phone: customerPhone,
        },
      };

      const res = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to initialize payment');
      if (data.clientSecret && data.paymentIntentId) {
        setClientSecret(data.clientSecret);
        setPaymentIntentId(data.paymentIntentId);
        try {
          if (typeof window !== 'undefined' && data.paymentIntentId) {
            window.sessionStorage.setItem('last_payment_intent', data.paymentIntentId);
          }
        } catch {
          // ignore storage failures
        }
        setPaymentModalOpen(true);
        return;
      }
      throw new Error('Missing client secret from server');
    } catch (err: unknown) {
      console.error('Checkout error', err);
      const message = err instanceof Error ? err.message : 'Checkout failed';
      addToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleClosePaymentModal = () => {
    setPaymentModalOpen(false);
  };

  const handlePaymentSuccess = () => {
    setPaymentModalOpen(false);
    if (paymentIntentId) {
      router.push(`/checkout/success?payment_intent=${encodeURIComponent(paymentIntentId)}`);
    } else {
      router.push('/checkout/success');
    }
  };

  return (
    <main className="min-h-screen bg-art-texture text-black">
      {/* Linen Canvas Background Pattern */}
      <style jsx global>{`
        .bg-art-texture {
          background-color: #fdfbf7;
          background-image: url("data:image/svg+xml,%3Csvg width='6' height='6' viewBox='0 0 6 6' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23800000' fill-opacity='0.03' fill-rule='evenodd'%3E%3Cpath d='M5 0h1L0 6V5zM6 5v1H5z'/%3E%3C/g%3E%3C/svg%3E");
        }
      `}</style>

      <div className="w-full px-4 py-12 relative z-10">
        <div className="mb-8">
          <Breadcrumbs items={[{ label: 'Checkout', href: '/checkout' }]} />
        </div>

        <header className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="font-serif text-4xl md:text-5xl font-bold text-[#800000]">Checkout</h1>
            <p className="font-serif text-gray-600 mt-2">Secure checkout — your payment is processed by Stripe.</p>
          </div>
          {items.length > 0 && (
            <div className="font-serif text-sm text-gray-600">
              <span className="font-bold text-[#800000] tabular-nums">{items.length}</span>{' '}
              <span>{items.length === 1 ? 'item' : 'items'}</span>
            </div>
          )}
        </header>

        {items.length === 0 ? (
          <div className="text-center py-20 bg-white/60 rounded-lg shadow-sm border border-[#800000]/10">
            <div className="inline-block p-6 bg-white rounded-full mb-6 shadow-sm">
              <ShoppingBag size={64} className="text-gray-400" />
            </div>
            <h2 className="font-serif text-3xl font-bold mb-4 text-gray-800">Your Cart is Empty</h2>
            <p className="font-serif text-lg text-gray-600 mb-8">Discover our collection of museum-quality masterpieces</p>
            <Link
              href="/artists-a-z"
              className="inline-flex items-center gap-2 bg-[#800000] text-white px-8 py-4 rounded-lg font-serif font-bold text-lg hover:bg-[#600000] transition-colors cursor-pointer"
            >
              Browse Collection
              <ArrowRight size={20} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Customer Details */}
            <div className="lg:col-span-2">
              <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-lg p-6 md:p-8 shadow-sm">
                <h2 className="font-serif text-2xl font-bold text-gray-800 mb-6">Customer Details</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="font-serif text-sm font-semibold text-gray-700 mb-2 block">First Name</label>
                    <input name="firstName" value={customerDetails.firstName} onChange={handleCustomerChange} required className="w-full px-4 py-3 border border-gray-300 rounded-lg font-serif focus:outline-none focus:border-[#800000]" />
                  </div>
                  <div>
                    <label className="font-serif text-sm font-semibold text-gray-700 mb-2 block">Last Name</label>
                    <input name="lastName" value={customerDetails.lastName} onChange={handleCustomerChange} required className="w-full px-4 py-3 border border-gray-300 rounded-lg font-serif focus:outline-none focus:border-[#800000]" />
                  </div>
                  <div>
                    <label className="font-serif text-sm font-semibold text-gray-700 mb-2 block">Email</label>
                    <input type="email" name="email" value={customerDetails.email} onChange={handleCustomerChange} required className="w-full px-4 py-3 border border-gray-300 rounded-lg font-serif focus:outline-none focus:border-[#800000]" />
                  </div>
                  <div>
                    <label className="font-serif text-sm font-semibold text-gray-700 mb-2 block">Mobile Number</label>
                    <input type="tel" name="mobileNumber" value={customerDetails.mobileNumber} onChange={handleCustomerChange} required className="w-full px-4 py-3 border border-gray-300 rounded-lg font-serif focus:outline-none focus:border-[#800000]" />
                  </div>
                </div>

                <div className="mt-8 border-t border-gray-200" />

                {deliveryType === 'home' && (
                  <div className="mt-8 space-y-5 animate-in fade-in slide-in-from-top-4 duration-300">
                    <h3 className="font-serif text-xl font-bold text-gray-800 border-b border-gray-100 pb-2">Home Delivery</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="font-serif text-sm font-semibold text-gray-700 mb-2 block">Country</label>
                        <input name="country" value={homeDelivery.country} onChange={handleHomeChange} required className="w-full px-4 py-3 border border-gray-300 rounded-lg font-serif focus:outline-none focus:border-[#800000]" />
                      </div>
                      <div>
                        <label className="font-serif text-sm font-semibold text-gray-700 mb-2 block">City</label>
                        <input name="city" value={homeDelivery.city} onChange={handleHomeChange} required className="w-full px-4 py-3 border border-gray-300 rounded-lg font-serif focus:outline-none focus:border-[#800000]" />
                      </div>
                      <div className="md:col-span-2">
                        <label className="font-serif text-sm font-semibold text-gray-700 mb-2 block">Road</label>
                        <input name="road" value={homeDelivery.road} onChange={handleHomeChange} required className="w-full px-4 py-3 border border-gray-300 rounded-lg font-serif focus:outline-none focus:border-[#800000]" />
                      </div>
                      <div>
                        <label className="font-serif text-sm font-semibold text-gray-700 mb-2 block">Building Name</label>
                        <input name="buildingName" value={homeDelivery.buildingName} onChange={handleHomeChange} required className="w-full px-4 py-3 border border-gray-300 rounded-lg font-serif focus:outline-none focus:border-[#800000]" />
                      </div>
                      <div>
                        <label className="font-serif text-sm font-semibold text-gray-700 mb-2 block">Apartment / Villa Number</label>
                        <input name="apartmentVilla" value={homeDelivery.apartmentVilla} onChange={handleHomeChange} required className="w-full px-4 py-3 border border-gray-300 rounded-lg font-serif focus:outline-none focus:border-[#800000]" />
                      </div>
                      <div>
                        <label className="font-serif text-sm font-semibold text-gray-700 mb-2 block">Area</label>
                        <input name="area" value={homeDelivery.area} onChange={handleHomeChange} required className="w-full px-4 py-3 border border-gray-300 rounded-lg font-serif focus:outline-none focus:border-[#800000]" />
                      </div>
                      <div>
                        <label className="font-serif text-sm font-semibold text-gray-700 mb-2 block">Postal / ZIP Code</label>
                        <input name="postalCode" value={homeDelivery.postalCode} onChange={handleHomeChange} required className="w-full px-4 py-3 border border-gray-300 rounded-lg font-serif focus:outline-none focus:border-[#800000]" />
                      </div>
                    </div>
                  </div>
                )}

                {deliveryType === 'local' && (
                  <div className="mt-8 space-y-5 animate-in fade-in slide-in-from-top-4 duration-300">
                    <h3 className="font-serif text-xl font-bold text-gray-800 border-b border-gray-100 pb-2">Delivery Address</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="md:col-span-2">
                        <label className="font-serif text-sm font-semibold text-gray-700 mb-1 block">Full Name</label>
                        <p className="text-xs text-gray-500 mb-2 font-serif">The first and last name of the person receiving the package.</p>
                        <input name="fullName" value={localDeliveryAddress.fullName} onChange={handleLocalChange} required className="w-full px-4 py-3 border border-gray-300 rounded-lg font-serif focus:outline-none focus:border-[#800000]" />
                      </div>
                      <div className="md:col-span-2">
                        <label className="font-serif text-sm font-semibold text-gray-700 mb-1 block">Phone Number</label>
                        <p className="text-xs text-gray-500 mb-2 font-serif">A contact number for delivery notifications or driver assistance.</p>
                        <input type="tel" name="phoneNumber" value={localDeliveryAddress.phoneNumber} onChange={handleLocalChange} required className="w-full px-4 py-3 border border-gray-300 rounded-lg font-serif focus:outline-none focus:border-[#800000]" />
                      </div>
                      <div className="md:col-span-2">
                        <label className="font-serif text-sm font-semibold text-gray-700 mb-1 block">Address Line 1</label>
                        <p className="text-xs text-gray-500 mb-2 font-serif">The primary street address (e.g., "123 Maple Avenue").</p>
                        <input name="addressLine1" value={localDeliveryAddress.addressLine1} onChange={handleLocalChange} required className="w-full px-4 py-3 border border-gray-300 rounded-lg font-serif focus:outline-none focus:border-[#800000]" />
                      </div>
                      <div className="md:col-span-2">
                        <label className="font-serif text-sm font-semibold text-gray-700 mb-1 block">Address Line 2 (Optional)</label>
                        <p className="text-xs text-gray-500 mb-2 font-serif">Secondary information like apartment, suite, unit, or building number.</p>
                        <input name="addressLine2" value={localDeliveryAddress.addressLine2} onChange={handleLocalChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg font-serif focus:outline-none focus:border-[#800000]" />
                      </div>
                      <div>
                        <label className="font-serif text-sm font-semibold text-gray-700 mb-1 block">City</label>
                        <p className="text-xs text-gray-500 mb-2 font-serif">The city or municipality.</p>
                        <input name="city" value={localDeliveryAddress.city} onChange={handleLocalChange} required className="w-full px-4 py-3 border border-gray-300 rounded-lg font-serif focus:outline-none focus:border-[#800000]" />
                      </div>
                      <div>
                        <label className="font-serif text-sm font-semibold text-gray-700 mb-1 block">State / Province / Region</label>
                        <p className="text-xs text-gray-500 mb-2 font-serif">The administrative area or state.</p>
                        <input name="stateRegion" value={localDeliveryAddress.stateRegion} onChange={handleLocalChange} required className="w-full px-4 py-3 border border-gray-300 rounded-lg font-serif focus:outline-none focus:border-[#800000]" />
                      </div>
                      <div>
                        <label className="font-serif text-sm font-semibold text-gray-700 mb-1 block">ZIP / Postal Code</label>
                        <p className="text-xs text-gray-500 mb-2 font-serif">The numeric or alphanumeric code for the specific delivery zone.</p>
                        <input name="postalCode" value={localDeliveryAddress.postalCode} onChange={handleLocalChange} required className="w-full px-4 py-3 border border-gray-300 rounded-lg font-serif focus:outline-none focus:border-[#800000]" />
                      </div>
                      <div>
                        <label className="font-serif text-sm font-semibold text-gray-700 mb-1 block">Country / Region</label>
                        <p className="text-xs text-gray-500 mb-2 font-serif">The destination country.</p>
                        <select name="country" value={localDeliveryAddress.country} onChange={handleLocalChange as any} required className="w-full px-4 py-3 border border-gray-300 rounded-lg font-serif focus:outline-none focus:border-[#800000] bg-white text-gray-800">
                          <option value="">Select country...</option>
                          <option value="Australia">Australia</option>
                          <option value="United States">United States</option>
                          <option value="United Kingdom">United Kingdom</option>
                          <option value="Canada">Canada</option>
                          <option value="United Arab Emirates">United Arab Emirates</option>
                          <option value="New Zealand">New Zealand</option>
                        </select>
                      </div>
                      <div className="md:col-span-2">
                        <label className="font-serif text-sm font-semibold text-gray-700 mb-1 block">Delivery Instructions (Optional)</label>
                        <p className="text-xs text-gray-500 mb-2 font-serif">A field for gate codes, landmark descriptions, or "leave at door" requests.</p>
                        <textarea name="deliveryInstructions" value={localDeliveryAddress.deliveryInstructions} onChange={handleLocalChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg font-serif focus:outline-none focus:border-[#800000] resize-y min-h-[100px]" />
                      </div>
                    </div>

                    <div className="mt-6 p-4 bg-orange-50 border border-orange-100 rounded-lg text-sm text-gray-700 font-serif leading-relaxed">
                      <strong>Note:</strong> Don't have these details now? No problem you can e-mail them together with your email order number to <a href="mailto:info@artmasons.com" className="text-[#800000] underline">info@artmasons.com</a> we will need them within 5 business days of placing your online order.
                    </div>
                  </div>
                )}

                <div className="mt-10">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 bg-[#800000] text-white px-6 py-4 rounded-lg font-serif font-bold text-lg hover:bg-[#600000] transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <Lock size={20} />
                    {loading ? 'Processing…' : 'Proceed to Payment'}
                  </button>

                  <p className="font-serif text-sm text-gray-500 mt-4 text-center">
                    Payment will open in a secure Stripe modal.
                  </p>
                </div>
              </form>
            </div>

            {/* Order Summary */}
            <aside className="lg:col-span-1 space-y-6">
              <div className="bg-white/90 border border-gray-200 rounded-lg p-6 shadow-sm backdrop-blur-sm sticky top-6">
                <h2 className="font-serif text-2xl font-bold mb-6 text-gray-800">Order Summary</h2>

                <div className="space-y-3 mb-6">
                  {items.map((it) => (
                    <div key={it.id} className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-serif text-sm font-semibold text-gray-800 truncate">{it.title}</p>
                        <p className="font-serif text-xs text-gray-500 mb-0.5">Size: {it.size || it.dimensions}</p>
                        <p className="font-serif text-xs text-gray-500 mb-0.5">Qty: {it.quantity}</p>
                        {it.frameOption && it.frameOption !== "Unframed" && (
                          <p className="font-serif text-xs text-gray-500">
                            Frame: {it.frameOption} (+{formatPrice(it.framePrice || 0, true)})
                          </p>
                        )}
                      </div>
                      <div className="font-serif text-sm font-bold text-[#800000] tabular-nums whitespace-nowrap">
                        {formatPrice(it.price * it.quantity, true)}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3 mb-6 pb-6 border-b border-gray-300">
                  <div className="flex justify-between items-baseline font-serif">
                    <span className="text-gray-700">Subtotal:</span>
                    <span className="font-semibold tabular-nums">{formatPrice(subtotal, true)}</span>
                  </div>
                  {tax > 0 && (
                    <div className="flex justify-between items-baseline font-serif">
                      <span className="text-gray-700">{taxLabel}</span>
                      <span className="font-semibold tabular-nums">{formatPrice(tax, true)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-baseline font-serif">
                    <span className="text-gray-700">Shipping:</span>
                    <span className="font-semibold text-green-600">FREE</span>
                  </div>
                </div>

                <div className="flex justify-between items-baseline font-serif text-xl font-bold">
                  <span className="text-gray-900">Total:</span>
                  <span className="text-[#800000] tabular-nums">{formatPrice(total, true)}</span>
                </div>

                <div className="pt-6">
                  <Link
                    href="/cart"
                    className="inline-flex items-center gap-2 text-[#800000] hover:underline font-serif font-semibold cursor-pointer"
                  >
                    ← Back to cart
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>

      <StripePaymentModal
        open={paymentModalOpen}
        clientSecret={clientSecret}
        paymentIntentId={paymentIntentId}
        onClose={handleClosePaymentModal}
        onSuccess={handlePaymentSuccess}
      />
    </main>
  );
}
