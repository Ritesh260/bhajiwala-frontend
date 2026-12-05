
"use client";

import {
  User,
  Phone,
  Bike,
  Clock3,
  CheckCircle2,
  Package,
  ShieldCheck,
} from "lucide-react";

export default function DeliveryInfo({ order }) {
  const partner = order?.deliveryPartner || {};

  const partnerName =
    partner.name ||
    order?.deliveryPartnerName ||
    "";

  const partnerPhone =
    partner.phone ||
    order?.deliveryPartnerPhone ||
    "";

  const vehicle =
    partner.vehicleType ||
    order?.deliveryVehicle ||
    "";

  const vehicleNumber = partner.vehicleNumber || "";
  const profilePhoto = partner.profilePhoto || "";

  const orderStatus = order?.orderStatus || "Pending";

  const isDelivered = orderStatus === "Delivered";
  const isCancelled = orderStatus === "Cancelled";

  const assignmentStatus = partner.assignmentStatus || "Unassigned";

  const isAssigned = Boolean(
    partner.partnerId &&
    assignmentStatus !== "Unassigned" &&
    assignmentStatus !== "Rejected"
  );

  const isAccepted = assignmentStatus === "Accepted";

  // ESTIMATED DELIVERY
  const estimatedDelivery =
    partner.estimatedDelivery ||
    order?.estimatedDeliveryAt ||
    order?.estimatedDelivery ||
    "";

  let estimatedTime = "";

  if (estimatedDelivery) {
    const date = new Date(estimatedDelivery);

    if (!Number.isNaN(date.getTime())) {
      estimatedTime = date.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      });
    }
  }

  // ASSIGNMENT LABEL
  const getAssignmentLabel = () => {
    if (isCancelled) return "Cancelled";
    if (isDelivered) return "Completed";
    if (assignmentStatus === "Rejected") return "Reassigning Partner";
    if (isAccepted) return "Accepted";
    if (isAssigned) return "Assigned";

    return "Unassigned";
  };

  return (
    <section className="bg-white rounded-[30px] border border-gray-100 shadow-sm p-6">

      {/* HEADING */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-gray-900">
          Delivery Partner
        </h2>

        <span
          className={`text-xs font-bold px-3 py-2 rounded-full ${
            isDelivered
              ? "bg-green-100 text-green-700"
              : isCancelled
              ? "bg-red-100 text-red-700"
              : isAssigned
              ? "bg-blue-100 text-blue-700"
              : "bg-orange-100 text-orange-700"
          }`}
        >
          {getAssignmentLabel()}
        </span>
      </div>

      {/* ASSIGNED PARTNER */}
      {isAssigned ? (
        <>
          {/* PROFILE */}
          <div className="mt-8 flex items-center gap-4">
            {profilePhoto ? (
              <img
                src={profilePhoto}
                alt={partnerName || "Delivery Partner"}
                className="w-16 h-16 rounded-full object-cover border-2 border-green-100"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
                <User className="text-green-600" size={30} />
              </div>
            )}

            <div className="min-w-0">
              <h3 className="font-bold text-lg text-gray-900">
                {partnerName || "Delivery Partner"}
              </h3>

              <p className="text-gray-500 text-sm">
                Delivery Executive
              </p>

              <span className="inline-flex items-center gap-1 mt-2 text-xs font-semibold bg-green-100 text-green-700 px-3 py-1 rounded-full">
                <ShieldCheck size={13} />
                {assignmentStatus}
              </span>
            </div>
          </div>

          {/* DETAILS */}
          <div className="mt-8 space-y-5">

            {partnerPhone && (
              <a
                href={`tel:${partnerPhone}`}
                className="flex items-center gap-3 text-gray-700 hover:text-green-600 transition"
              >
                <Phone className="text-green-600 shrink-0" size={20} />
                <span>{partnerPhone}</span>
              </a>
            )}

            {vehicle && (
              <div className="flex items-center gap-3">
                <Bike className="text-green-600 shrink-0" size={20} />

                <div>
                  <p className="text-gray-700">{vehicle}</p>

                  {vehicleNumber && (
                    <p className="text-xs text-gray-400 mt-1">
                      {vehicleNumber}
                    </p>
                  )}
                </div>
              </div>
            )}

            {estimatedTime && (
              <div className="flex items-center gap-3">
                <Clock3 className="text-green-600 shrink-0" size={20} />

                <div>
                  <p className="text-gray-700">
                    Estimated Arrival
                  </p>

                  <p className="text-sm font-semibold text-green-700 mt-1">
                    {estimatedTime}
                  </p>
                </div>
              </div>
            )}

          </div>

          {/* WAITING FOR ACCEPTANCE */}
          {!isAccepted && !isDelivered && !isCancelled && (
            <div className="mt-6 bg-blue-50 border border-blue-100 rounded-2xl p-4">
              <p className="text-sm text-blue-800">
                Your delivery partner has been assigned. Waiting for order acceptance.
              </p>
            </div>
          )}

          {/* CONTACT */}
          {partnerPhone && !isDelivered && !isCancelled && (
            <a
              href={`tel:${partnerPhone}`}
              className="flex items-center justify-center gap-2 mt-8 w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-2xl font-semibold transition"
            >
              <Phone size={18} />
              Contact Delivery Partner
            </a>
          )}

          {/* DELIVERED */}
          {isDelivered && (
            <div className="mt-6 flex items-center gap-2 bg-green-50 text-green-700 p-4 rounded-2xl">
              <CheckCircle2 size={20} />

              <span className="text-sm font-semibold">
                Your order has been delivered successfully.
              </span>
            </div>
          )}
        </>
      ) : (
        /* NO PARTNER */
        <div className="mt-8 bg-green-50 rounded-2xl p-5">

          <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
            {isDelivered ? (
              <CheckCircle2 className="text-green-600" size={27} />
            ) : isCancelled ? (
              <Package className="text-red-500" size={27} />
            ) : (
              <Bike className="text-green-600" size={27} />
            )}
          </div>

          <h3 className="font-bold text-gray-900 mt-4">
            {isCancelled
              ? "Order Cancelled"
              : isDelivered
              ? "Delivery Completed"
              : assignmentStatus === "Rejected"
              ? "Finding Another Delivery Partner"
              : "Delivery Partner Not Assigned"}
          </h3>

          <p className="text-sm text-gray-500 mt-2 leading-6">
            {isCancelled
              ? "This order has been cancelled."
              : isDelivered
              ? "Your order has been delivered successfully."
              : assignmentStatus === "Rejected"
              ? "The previous delivery assignment was rejected. We are waiting for another delivery partner."
              : "Your order has been received successfully. Delivery partner details will appear here once a partner is assigned."}
          </p>

          {estimatedTime && !isCancelled && !isDelivered && (
            <div className="flex items-center gap-2 mt-5 text-green-700 text-sm font-semibold">
              <Clock3 size={18} />
              Estimated Arrival: {estimatedTime}
            </div>
          )}
        </div>
      )}
      {isCancelled && order.cancellation?.reason && <div className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700"><b>Cancellation reason:</b> {order.cancellation.reason}</div>}
      {order.refund && <div className="mt-4 rounded-xl bg-purple-50 p-4 text-sm text-purple-800"><b>Refund status:</b> {order.refund.status} · ₹{Number(order.refund.amount || 0).toLocaleString("en-IN")}{order.refund.gatewayReference ? ` · Reference ${order.refund.gatewayReference}` : ""}</div>}
    </section>
  );
}
