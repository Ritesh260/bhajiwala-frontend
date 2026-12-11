
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import CartItems from "./sections/CartItems";
import CartSummary from "./sections/CartSummary";
import EmptyCart from "./sections/EmptyCart";

import { getCart } from "@/api/cart_apis";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

export default function CartPage() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch cart from backend
  const fetchCart = useCallback(async () => {
    try {
      setError("");

      const response = await getCart();

      const cartData =
        response?.cart ||
        response?.data?.cart ||
        response?.data ||
        response;

      setItems(Array.isArray(cartData?.items) ? cartData.items : []);
    } catch (err) {
      console.error("Cart fetch error:", err);

      setError(
        err?.response?.data?.message ||
          "Unable to load your cart. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Check authentication
  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated) {
      router.replace("/login?redirect=/cart");
      return;
    }

    const timer = window.setTimeout(fetchCart, 0);
    return () => window.clearTimeout(timer);
  }, [authLoading, isAuthenticated, router, fetchCart]);

  // Update header cart count
  const notifyCartUpdate = () => {
    window.dispatchEvent(new Event("cartUpdated"));
  };

  // Update quantity
  const handleUpdateQuantity = async (itemId, quantity) => {
    try {
      const { updateCartItem } = await import("@/api/cart_apis");

      await updateCartItem(itemId, quantity);

      await fetchCart();
      notifyCartUpdate();
    } catch (err) {
      console.error("Quantity update error:", err);

      showToast(
        err?.response?.data?.message ||
          "Unable to update quantity.",
        "error"
      );
    }
  };

  // Remove item
  const handleRemoveItem = async (itemId) => {
    try {
      const { removeCartItem } = await import("@/api/cart_apis");

      await removeCartItem(itemId);

      await fetchCart();
      notifyCartUpdate();
    } catch (err) {
      console.error("Remove cart item error:", err);

      showToast(
        err?.response?.data?.message ||
          "Unable to remove this product.",
        "error"
      );
    }
  };

  if (authLoading || loading) {
    return (
      <main className="min-h-screen bg-[#F8FAF5] pt-40 lg:pt-32 pb-20">
        <div className="max-w-7xl mx-auto px-5">
          <div className="animate-pulse space-y-6">
            <div className="h-10 w-64 rounded-xl bg-gray-200" />
            <div className="grid gap-8 lg:grid-cols-3">
              <div className="space-y-5 lg:col-span-2">
                {[1, 2].map((item) => (
                  <div
                    key={item}
                    className="flex min-h-40 items-center gap-5 rounded-[30px] bg-white p-5"
                  >
                    <div className="h-28 w-28 shrink-0 rounded-3xl bg-gray-200" />
                    <div className="flex-1 space-y-4">
                      <div className="h-6 w-1/2 rounded bg-gray-200" />
                      <div className="h-4 w-1/3 rounded bg-gray-100" />
                      <div className="h-9 w-28 rounded-full bg-gray-100" />
                    </div>
                    <div className="hidden h-6 w-16 rounded bg-gray-200 sm:block" />
                  </div>
                ))}
              </div>
              <div className="h-80 rounded-[35px] bg-white p-7">
                <div className="h-8 w-1/2 rounded bg-gray-200" />
                <div className="mt-8 space-y-5">
                  {[1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className="h-4 rounded bg-gray-100"
                    />
                  ))}
                </div>
                <div className="mt-10 h-12 rounded-2xl bg-gray-200" />
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (error) {
    return (
      <main className="min-h-screen bg-[#F8FAF5] pt-40 lg:pt-32 pb-20">
        <div className="max-w-7xl mx-auto px-5 text-center">
          <p className="text-red-500 font-semibold">{error}</p>

          <button
            onClick={() => {
              setLoading(true);
              fetchCart();
            }}
            className="mt-5 bg-green-600 text-white px-4 sm:px-6 py-3 rounded-xl"
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

  // Empty cart
  if (items.length === 0) {
    return <EmptyCart />;
  }

  return (
    <main className="min-h-screen bg-[#F8FAF5] pt-40 lg:pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-5">

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-8 sm:mb-10">
          Your Shopping Cart
          <span className="block text-green-600">
            Fresh Picks 🥬
          </span>
        </h1>

        <div className="grid lg:grid-cols-3 gap-10">

          <div className="lg:col-span-2">
            <CartItems
              items={items}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
            />
          </div>

          <div>
            <CartSummary items={items} />
          </div>

        </div>
      </div>
    </main>
  );
}
