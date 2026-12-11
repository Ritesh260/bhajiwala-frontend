
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import {
  CircleCheckBig,
  ShoppingBag,
  Truck,
  ArrowRight,
  Receipt,
} from "lucide-react";

import { getOrderById } from "@/api/order_apis";

export function OrderSuccessSkeleton() {
  return (
    <main className="min-h-screen bg-[#F8FAF5] px-5 py-20">
      <div className="mx-auto max-w-2xl animate-pulse rounded-[35px] border border-gray-100 bg-white p-8 text-center shadow-xl lg:p-12">
        <div className="mx-auto h-28 w-28 rounded-full bg-gray-200" />
        <div className="mx-auto mt-8 h-10 w-2/3 rounded bg-gray-200" />
        <div className="mx-auto mt-4 h-5 w-full rounded bg-gray-100" />
        <div className="mx-auto mt-2 h-5 w-3/4 rounded bg-gray-100" />
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-28 rounded-2xl bg-gray-100" />
          ))}
        </div>
        <div className="mt-6 h-16 rounded-2xl bg-gray-100" />
        <div className="mt-10 h-14 rounded-2xl bg-gray-200" />
      </div>
    </main>
  );
}

export default function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      if (!orderId) {
        setError("Order ID not found.");
        setLoading(false);
        return;
      }

      try {
        const data = await getOrderById(orderId);

        if (!data.success) {
          throw new Error(data.message || "Unable to fetch order.");
        }

        setOrder(data.order || data.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load your order details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  const orderNumber = order?.orderNumber || order?._id;

  const paymentMethod =
    order?.paymentMethod === "COD"
      ? "Cash on Delivery"
      : order?.paymentMethod || "Cash on Delivery";

  if (loading) {
    return <OrderSuccessSkeleton />;
  }

  if (error || !order) {
    return (
      <main className="min-h-screen bg-[#F8FAF5] flex items-center justify-center px-5 py-20">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 text-center shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900">
            Order Details Unavailable
          </h2>

          <p className="mt-3 text-red-600 text-sm">
            {error || "We couldn't find your order."}
          </p>

          <Link
            href="/my-orders"
            className="inline-flex mt-6 bg-green-600 hover:bg-green-700 text-white px-4 sm:px-6 py-3 rounded-xl font-semibold"
          >
            Go to My Orders
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8FAF5] flex items-center justify-center px-5 py-20">
      <div className="max-w-2xl w-full bg-white rounded-[35px] shadow-xl border border-gray-100 p-8 lg:p-12 text-center">

        <div className="mx-auto w-28 h-28 rounded-full bg-green-100 flex items-center justify-center animate-pulse">
          <CircleCheckBig
            size={70}
            className="text-green-600"
          />
        </div>

        <h1 className="mt-8 text-4xl lg:text-5xl font-bold text-gray-900">
          Order Confirmed
        </h1>

        <p className="mt-4 text-gray-600 leading-8">
          Thank you for shopping with
          <span className="font-semibold text-green-600">
            {" "}BhajiWala
          </span>.
          Your fresh vegetables are now being prepared.
        </p>

        <div className="grid sm:grid-cols-3 gap-4 mt-10">

          <div className="rounded-2xl bg-green-50 p-5">
            <Receipt className="text-green-600 mx-auto mb-3" />

            <p className="text-gray-500 text-sm">
              Order ID
            </p>

            <h3 className="font-bold text-gray-900 mt-1 break-all">
              {orderNumber}
            </h3>
          </div>

          <div className="rounded-2xl bg-green-50 p-5">
            <Truck className="text-green-600 mx-auto mb-3" />

            <p className="text-gray-500 text-sm">
              Delivery Time
            </p>

            <h3 className="font-bold text-gray-900 mt-1">
              {order?.estimatedDelivery || "To be confirmed"}
            </h3>
          </div>

          <div className="rounded-2xl bg-green-50 p-5">
            <ShoppingBag className="text-green-600 mx-auto mb-3" />

            <p className="text-gray-500 text-sm">
              Payment
            </p>

            <h3 className="font-bold text-gray-900 mt-1">
              {paymentMethod}
            </h3>
          </div>

        </div>

        <div className="mt-6 rounded-2xl border border-green-100 p-5 flex justify-between items-center gap-4">
          <span className="text-gray-600 font-medium">
            Order Status
          </span>

          <span className="bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold">
            {order.orderStatus || "Pending"}
          </span>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row gap-4">

          <Link
            href={`/track-order?orderId=${encodeURIComponent(order._id)}`}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white rounded-2xl py-4 font-semibold flex items-center justify-center gap-2 transition"
          >
            Track Order
            <ArrowRight size={20} />
          </Link>

          <Link
            href="/products"
            className="flex-1 border-2 border-green-600 text-green-600 hover:bg-green-600 hover:text-white rounded-2xl py-4 font-semibold transition"
          >
            Continue Shopping
          </Link>

        </div>

      </div>
    </main>
  );
}
