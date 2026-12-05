"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Truck,
  Tag,
  ArrowRight,
} from "lucide-react";
import { getPublicDeliverySettings } from "@/api/store_settings_apis";

const getVariant = (item) => {
  if (!item.product || !item.variantId) return null;
  return item.product.variants?.find(
    (variant) => String(variant._id) === String(item.variantId)
  );
};

export default function CartSummary({ items = [] }) {
  const [deliverySettings, setDeliverySettings] = useState(null);
  const [deliveryError, setDeliveryError] = useState(false);

  useEffect(() => {
    let active = true;
    getPublicDeliverySettings()
      .then((settings) => {
        if (active) setDeliverySettings(settings);
      })
      .catch((error) => {
        console.error("Failed to load delivery settings:", error);
        if (active) setDeliveryError(true);
      });
    return () => {
      active = false;
    };
  }, []);


  const subtotal = useMemo(() => items.reduce((total, item) => {
    const priceData = getVariant(item) || item.product;
    if (!priceData) return total;
    const price = Number(
      priceData.discountPrice > 0 ? priceData.discountPrice : priceData.price || 0
    );
    return total + price * item.quantity;
  }, 0), [items]);

  const discount = useMemo(() => items.reduce((total, item) => {
    const priceData = getVariant(item) || item.product;
    if (!priceData) return total;
    const originalPrice = Number(priceData.price || 0);
    const sellingPrice = Number(
      priceData.discountPrice > 0 ? priceData.discountPrice : priceData.price || 0
    );
    return total + Math.max(originalPrice - sellingPrice, 0) * item.quantity;
  }, 0), [items]);

  const delivery = useMemo(() => {
    if (!items.length || !deliverySettings) return 0;
    if (
      deliverySettings.isFreeDeliveryEnabled &&
      subtotal >= Number(deliverySettings.freeDeliveryThreshold || 0)
    ) return 0;
    return Number(deliverySettings.deliveryCharge || 0);
  }, [deliverySettings, items.length, subtotal]);
  const total = subtotal + delivery;
  const money = (value) => `₹${Number(value || 0).toFixed(2)}`;

  return (
    <div className="sticky top-28 rounded-[35px] border border-gray-100 bg-white p-7 shadow-xl">
      <div className="mb-7 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-100">
          <ShoppingBag className="text-green-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Order Summary</h2>
          <p className="text-sm text-gray-500">Fresh vegetables cart</p>
        </div>
      </div>

      <div className="space-y-5">
        <div className="flex justify-between text-gray-600">
          <span>Subtotal</span><span className="font-semibold text-gray-900">{money(subtotal)}</span>
        </div>
        <div className="flex justify-between text-gray-600">
          <div className="flex items-center gap-2"><Truck size={18} className="text-green-600" />Delivery</div>
          <span className="font-semibold text-gray-900">
            {deliverySettings ? (delivery === 0 ? <span className="text-green-600">FREE</span> : money(delivery)) : deliveryError ? "Set at checkout" : "Loading…"}
          </span>
        </div>
        {deliverySettings?.isFreeDeliveryEnabled && delivery > 0 && (
          <p className="-mt-3 text-right text-xs text-gray-500">
            Free delivery on orders above {money(deliverySettings.freeDeliveryThreshold)}
          </p>
        )}
        <div className="flex justify-between text-green-600">
          <div className="flex items-center gap-2"><Tag size={18} />Discount</div>
          <span className="font-semibold">-{money(discount)}</span>
        </div>
      </div>

      <div className="my-7 border-t border-gray-200" />
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-gray-900">Total</h3>
        <h3 className="text-3xl font-extrabold text-green-600">{deliveryError ? "Set at checkout" : money(total)}</h3>
      </div>
      <Link href="/checkout" className="mt-8 flex w-full items-center justify-center gap-3 rounded-2xl bg-green-600 py-4 font-semibold text-white transition hover:bg-green-700">
        Proceed To Checkout <ArrowRight size={20} />
      </Link>
      <Link href="/products" className="mt-4 block text-center font-semibold text-green-600 hover:text-green-700">
        Continue Shopping
      </Link>
    </div>
  );
}
