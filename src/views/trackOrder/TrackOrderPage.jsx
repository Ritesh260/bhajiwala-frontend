
"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { useSearchParams } from "next/navigation";
import { io } from "socket.io-client";
import { CheckCircle2, X } from "lucide-react";

import DeliveryTracker from "./sections/DeliveryTracker";
import OrderStatus from "./sections/OrderStatus";
import DeliveryInfo from "./sections/DeliveryInfo";

import api from "@/api/axios";
import { cancelOrder, requestOrderRefund } from "@/api/order_apis";

function TrackOrderSkeleton() {
  return (
    <main className="min-h-screen bg-[#F8FAF5] pb-20 pt-40 lg:pt-28">
      <div className="mx-auto max-w-7xl animate-pulse px-5">
        <div className="mx-auto mb-12 max-w-xl space-y-4 text-center">
          <div className="mx-auto h-8 w-36 rounded-full bg-gray-200" />
          <div className="mx-auto h-10 w-3/4 rounded bg-gray-200" />
          <div className="mx-auto h-4 w-2/3 rounded bg-gray-100" />
        </div>
        <div className="mb-8 h-32 rounded-3xl bg-white" />
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="h-[420px] rounded-3xl bg-white lg:col-span-2" />
          <div className="space-y-6">
            <div className="h-48 rounded-3xl bg-white" />
            <div className="h-48 rounded-3xl bg-white" />
          </div>
        </div>
      </div>
    </main>
  );
}

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const [liveConnected, setLiveConnected] = useState(false);
  const [notification, setNotification] = useState("");
  const [showDeliveredModal, setShowDeliveredModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("Ordered by mistake");
  const [cancelling, setCancelling] = useState(false);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [refundReason, setRefundReason] = useState("");
  const [requestingRefund, setRequestingRefund] = useState(false);

  const orderRef = useRef(null);
  const requestInProgressRef = useRef(false);
  const controllerRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    orderRef.current = order;
  }, [order]);

  // SHOW DELIVERED SUCCESS MODAL
  useEffect(() => {
    if (order?.orderStatus === "Delivered") {
      const timer = window.setTimeout(() => setShowDeliveredModal(true), 0);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [order?.orderStatus]);

  // FETCH ORDER
  const fetchOrder = useCallback(async (initialLoad = false) => {
    if (!orderId) {
      setError("Order ID not found. Please open tracking from My Orders.");
      setLoading(false);
      return;
    }

    if (requestInProgressRef.current) return;

    requestInProgressRef.current = true;

    const controller = new AbortController();
    controllerRef.current = controller;

    try {
      if (initialLoad && !orderRef.current) {
        setLoading(true);
      }

      const { data } = await api.get(
        `/user/orders/${orderId}/tracking`,
        { signal: controller.signal }
      );

      if (!data.success) {
        throw new Error(data.message || "Unable to fetch order details");
      }

      const updatedOrder = data.order || data.data;

      if (!updatedOrder) {
        throw new Error("Order details not found.");
      }

      setOrder(updatedOrder);
      orderRef.current = updatedOrder;

      setError("");
      setLastUpdated(new Date());
    } catch (err) {
      if (
        err.name === "CanceledError" ||
        err.code === "ERR_CANCELED"
      ) {
        return;
      }

      const message =
        err.response?.data?.message ||
        err.message ||
        "Unable to load order details";

      if (!orderRef.current) {
        setError(message);
      }
    } finally {
      requestInProgressRef.current = false;

      if (controllerRef.current === controller) {
        controllerRef.current = null;
      }

      setLoading(false);
      setRefreshing(false);
    }
  }, [orderId]);

  // INITIAL FETCH
  useEffect(() => {
    const timer = window.setTimeout(() => fetchOrder(true), 0);
    return () => window.clearTimeout(timer);

    return () => {
      controllerRef.current?.abort();
      controllerRef.current = null;
      requestInProgressRef.current = false;
    };
  }, [fetchOrder]);

  // SOCKET CONNECTION
  useEffect(() => {
    if (!orderId || order?.orderStatus === "Cancelled") return;

    const token = localStorage.getItem("userToken");

    if (!token) {
      console.error("Customer authentication token not found");
      const timer = window.setTimeout(() => setLiveConnected(false), 0);
      return () => window.clearTimeout(timer);
    }

    const socketUrl = (
      process.env.NEXT_PUBLIC_API_URL || ""
    ).replace(/\/api\/?$/, "");

    if (!socketUrl) {
      console.error("Socket URL is missing");
      return;
    }

    const socket = io(socketUrl, {
      autoConnect: false,
      auth: { token },
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    // COMMON EVENT HANDLER
    const handleOrderUpdate = (update, eventType) => {
      console.log(`CUSTOMER ${eventType} EVENT:`, update);

      setOrder((previousOrder) => {
        if (!previousOrder) return previousOrder;

        const updatedOrder = {
          ...previousOrder,
          ...update,
          deliveryPartner: {
            ...(previousOrder.deliveryPartner || {}),
            ...(update.deliveryPartner || {}),
          },
        };

        orderRef.current = updatedOrder;
        return updatedOrder;
      });

      setLastUpdated(new Date());

      if (eventType === "accepted") {
        setNotification("Your delivery partner has accepted your order!");
      }

      if (eventType === "status-updated") {
        setNotification(
          `Your order status is now: ${update.orderStatus}`
        );
      }

      if (eventType === "location-updated") {
        console.log("Delivery partner location updated");
      }
    };

    // CONNECT
    socket.on("connect", () => {
      console.log("Customer tracking socket connected:", socket.id);

      setLiveConnected(true);

      socket.emit("order:join", orderId, (result) => {
        if (!result?.success) {
          console.error("Order room join failed:", result?.message);
        } else {
          console.log("Customer successfully joined order room:", orderId);
        }
      });
    });

    // CONNECTION ERROR
    socket.on("connect_error", (err) => {
      console.error("Socket connection error:", err.message);
      setLiveConnected(false);
    });

    // DISCONNECT
    socket.on("disconnect", (reason) => {
      console.log("Customer tracking socket disconnected:", reason);
      setLiveConnected(false);
    });

    // EVENTS
    socket.on("order:accepted", (data) => {
      handleOrderUpdate(data, "accepted");
    });

    socket.on("order:status-updated", (data) => {
      handleOrderUpdate(data, "status-updated");
    });

    socket.on("order:location-updated", (data) => {
      handleOrderUpdate(data, "location-updated");
    });

    socket.connect();

    return () => {
      socket.off("connect");
      socket.off("connect_error");
      socket.off("disconnect");

      socket.off("order:accepted");
      socket.off("order:status-updated");
      socket.off("order:location-updated");

      socket.disconnect();
      socketRef.current = null;
      setLiveConnected(false);
    };
  }, [orderId, order?.orderStatus]);

  const handleCancelOrder = async () => {
    if (!order?._id || cancelling) return;
    setCancelling(true); setError("");
    try {
      const result = await cancelOrder(order._id, { reason: cancelReason });
      setOrder(result.order || { ...order, orderStatus: "Cancelled", cancellation: { reason: cancelReason } });
      setShowCancelModal(false);
      setNotification("Your order was cancelled.");
    } catch (err) { setError(err.response?.data?.message || "Unable to cancel this order"); }
    finally { setCancelling(false); }
  };

  const handleRefundRequest = async () => {
    if (!order?._id || refundReason.trim().length < 3 || requestingRefund) return;
    setRequestingRefund(true); setError("");
    try {
      const result = await requestOrderRefund(order._id, refundReason.trim());
      setOrder((current) => ({ ...current, refund: result.refund }));
      setShowRefundModal(false); setNotification("Your refund request was sent for admin review.");
    } catch (err) { setError(err.response?.data?.message || "Unable to submit refund request"); }
    finally { setRequestingRefund(false); }
  };

  // MANUAL REFRESH
  const handleManualRefresh = () => {
    if (requestInProgressRef.current) return;

    setRefreshing(true);
    fetchOrder(false);
  };

  // LOADING
  if (loading && !order) {
    return <TrackOrderSkeleton />;
  }

  // ERROR
  if (error && !order) {
    return (
      <main className="min-h-screen bg-[#F8FAF5] pt-40 lg:pt-28 pb-20 flex items-center justify-center px-5">
        <div className="bg-white rounded-3xl shadow-sm p-8 text-center max-w-md w-full">
          <h2 className="text-2xl font-bold text-gray-900">
            Unable to Track Order
          </h2>

          <p className="text-gray-500 mt-3">{error}</p>

          <button
            onClick={() => fetchOrder(true)}
            className="mt-6 bg-green-600 hover:bg-green-700 text-white px-4 sm:px-6 py-3 rounded-xl font-semibold"
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

  if (!order) return null;

  const partner = order.deliveryPartner || {};

  const isPartnerAssigned = Boolean(
    partner.partnerId &&
    partner.assignmentStatus !== "Unassigned"
  );
  const canCancelOrder = ["Pending", "Confirmed"].includes(order.orderStatus);

  const isPartnerLocationAvailable =
    partner.trackingLatitude !== null &&
    partner.trackingLatitude !== undefined &&
    partner.trackingLongitude !== null &&
    partner.trackingLongitude !== undefined;

  return (
    <>
      <main className="min-h-screen bg-[#F8FAF5] pt-40 lg:pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-5">

          {/* HEADER */}
          <div className="text-center mb-12">
            <span className="bg-green-100 text-green-700 px-4 py-2 rounded-full font-semibold">
              Order Tracking
            </span>

            <h1 className="mt-5 text-4xl sm:text-5xl font-bold text-gray-900">
              Track Your Order
            </h1>

            <p className="mt-4 text-gray-600">
              Stay updated with every step of your delivery.
            </p>

            <p className="mt-3 text-sm text-gray-500">
              Order ID: {order.orderNumber || order._id}
            </p>

            {/* CONNECTION */}
            <div className="flex items-center justify-center gap-2 mt-4">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  liveConnected ? "bg-green-500" : "bg-orange-400"
                }`}
              />

              <span
                className={`text-xs font-medium ${
                  liveConnected ? "text-green-700" : "text-orange-600"
                }`}
              >
                {liveConnected
                  ? "Live tracking connected"
                  : "Live tracking unavailable"}
              </span>
            </div>

            {lastUpdated && (
              <p className="text-xs text-gray-400 mt-2">
                Last updated: {lastUpdated.toLocaleTimeString("en-IN")}
              </p>
            )}
          </div>

          {/* NOTIFICATION */}
          {notification && (
            <div className="max-w-3xl mx-auto mb-8 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center justify-between gap-4">
              <p className="text-sm font-semibold text-green-800">
                🔔 {notification}
              </p>

              <button
                onClick={() => setNotification("")}
                className="text-green-700 font-bold text-lg"
                aria-label="Dismiss notification"
              >
                ×
              </button>
            </div>
          )}

          {/* PARTNER NOT ASSIGNED */}
          {!isPartnerAssigned && order.orderStatus !== "Delivered" && (
            <div className="max-w-4xl mx-auto mb-8 bg-white border border-orange-200 rounded-3xl p-6 sm:p-8 shadow-sm">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 shrink-0 rounded-2xl bg-orange-50 flex items-center justify-center text-2xl">
                  🛵
                </div>

                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Finding a delivery partner
                  </h2>

                  <p className="text-gray-600 text-sm mt-2 leading-6">
                    Your order has been placed successfully. We are waiting
                    for a delivery partner to be assigned. Partner details
                    and live location will appear here once assigned.
                  </p>

                  <span className="inline-flex mt-4 px-3 py-1.5 rounded-full bg-orange-50 text-orange-700 text-xs font-bold">
                    {partner.assignmentStatus || "Unassigned"}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* PARTNER ASSIGNED BUT LOCATION NOT AVAILABLE */}
          {isPartnerAssigned &&
            !isPartnerLocationAvailable &&
            order.orderStatus !== "Delivered" && (
              <div className="max-w-4xl mx-auto mb-8 bg-white border border-blue-200 rounded-3xl p-6 shadow-sm">
                <h2 className="text-lg font-bold text-gray-900">
                  Delivery partner assigned
                </h2>

                <p className="text-sm text-gray-600 mt-2">
                  {partner.name || "Your delivery partner"} has been assigned.
                  Live location will appear once the partner starts sharing GPS.
                </p>
              </div>
            )}

          {/* TRACKING CONTENT */}
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <DeliveryTracker order={order} />
            </div>

            <div className="space-y-6">
              <OrderStatus order={order} />
              <DeliveryInfo order={order} />
            </div>
          </div>

          {/* REFRESH */}
          <div className="flex justify-center mt-8">
            <div className="flex flex-wrap justify-center gap-3"><button onClick={handleManualRefresh} disabled={refreshing} className="bg-white border border-gray-200 hover:bg-gray-50 disabled:opacity-60 text-gray-700 px-4 sm:px-6 py-3 rounded-xl font-semibold transition">{refreshing ? "Refreshing..." : "Refresh Order Status"}</button>{canCancelOrder && <button onClick={() => setShowCancelModal(true)} className="rounded-xl border border-red-200 bg-white px-4 sm:px-6 py-3 font-semibold text-red-600 hover:bg-red-50">Cancel Order</button>}{["Delivered", "Cancelled"].includes(order.orderStatus) && order.paymentStatus === "Paid" && !order.refund && <button onClick={() => setShowRefundModal(true)} className="rounded-xl border border-purple-200 bg-white px-4 sm:px-6 py-3 font-semibold text-purple-700 hover:bg-purple-50">Request refund review</button>}</div>
          </div>
        </div>
      </main>

      {showCancelModal && <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4"><div role="dialog" aria-modal="true" aria-labelledby="track-cancel-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"><h2 id="track-cancel-title" className="text-lg font-bold">Cancel this order?</h2><p className="mt-1 text-sm text-gray-500">Choose a reason. This action cannot be undone.</p><label className="mt-5 block text-sm font-semibold">Reason<select value={cancelReason} onChange={(event) => setCancelReason(event.target.value)} className="mt-2 w-full rounded-xl border px-3 py-3">{["Ordered by mistake", "Changed my mind", "Wrong address", "Taking too long", "Duplicate order", "Other"].map((reason) => <option key={reason}>{reason}</option>)}</select></label><div className="mt-6 flex justify-end gap-3"><button onClick={() => setShowCancelModal(false)} className="rounded-xl border px-4 py-2 text-sm font-semibold">Keep order</button><button disabled={cancelling} onClick={handleCancelOrder} className="rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">{cancelling ? "Cancelling…" : "Confirm cancellation"}</button></div></div></div>}
      {showRefundModal && <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4"><div role="dialog" aria-modal="true" aria-labelledby="refund-request-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"><h2 id="refund-request-title" className="text-lg font-bold">Request refund review</h2><p className="mt-1 text-sm text-gray-500">BhajiWala will review your request. This does not mean a refund has been transferred.</p><label className="mt-5 block text-sm font-semibold">Reason<textarea value={refundReason} onChange={(event) => setRefundReason(event.target.value)} maxLength={500} rows={4} className="mt-2 w-full rounded-xl border px-3 py-3" /></label><div className="mt-6 flex justify-end gap-3"><button onClick={() => setShowRefundModal(false)} className="rounded-xl border px-4 py-2 text-sm">Close</button><button disabled={refundReason.trim().length < 3 || requestingRefund} onClick={handleRefundRequest} className="rounded-xl bg-purple-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">{requestingRefund ? "Sending…" : "Send request"}</button></div></div></div>}

      {/* DELIVERED SUCCESS MODAL */}
      {showDeliveredModal && (
        <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative bg-white w-full max-w-md rounded-[32px] p-7 sm:p-9 text-center shadow-2xl animate-in zoom-in-95 duration-300">

            <button
              onClick={() => setShowDeliveredModal(false)}
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition"
              aria-label="Close success popup"
            >
              <X size={19} />
            </button>

            <div className="w-24 h-24 mx-auto rounded-full bg-green-100 flex items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-green-600 flex items-center justify-center text-white">
                <CheckCircle2 size={42} strokeWidth={2.5} />
              </div>
            </div>

            <span className="inline-flex mt-6 bg-green-50 text-green-700 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider">
              Delivery Completed
            </span>

            <h2 className="text-3xl font-extrabold text-gray-900 mt-5">
              Order Delivered!
            </h2>

            <p className="text-gray-500 mt-3 leading-6">
              Great news! Your BhajiWala order has been successfully delivered.
              We hope you enjoy your fresh products.
            </p>

            <div className="mt-6 bg-gray-50 border border-gray-100 rounded-2xl p-4">
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">
                Order Number
              </p>

              <p className="text-base font-bold text-gray-900 mt-2 break-all">
                {order.orderNumber || order._id}
              </p>

              <div className="flex items-center justify-center gap-2 mt-3 text-green-700 text-sm font-semibold">
                <CheckCircle2 size={17} />
                Successfully Delivered
              </div>
            </div>

            <button
              onClick={() => setShowDeliveredModal(false)}
              className="w-full mt-7 bg-green-600 hover:bg-green-700 text-white py-3.5 rounded-xl font-bold transition shadow-lg shadow-green-100"
            >
              Continue
            </button>

            <p className="text-xs text-gray-400 mt-4">
              Thank you for shopping with BhajiWala!
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <TrackOrderSkeleton />
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
