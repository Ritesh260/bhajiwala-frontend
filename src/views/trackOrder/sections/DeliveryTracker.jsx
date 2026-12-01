
"use client";

import { useEffect, useRef, useState } from "react";

import {
  Bike,
  Clock3,
  MapPin,
  Navigation,
  PackageCheck,
  Truck,
} from "lucide-react";

export default function DeliveryTracker({ order }) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const leafletRef = useRef(null);

  const partnerMarkerRef = useRef(null);
  const customerMarkerRef = useRef(null);
  const routeRef = useRef(null);

  const hasFittedBoundsRef = useRef(false);

  const [mapLoaded, setMapLoaded] = useState(false);

  const status = order?.orderStatus || "Pending";
  const partner = order?.deliveryPartner || {};
  const address = order?.deliveryAddress || {};

  const isOutForDelivery = status === "Out for Delivery";
  const isDelivered = status === "Delivered";
  const isCancelled = status === "Cancelled";

  const isPartnerAssigned = Boolean(
    partner.partnerId &&
    partner.assignmentStatus !== "Unassigned"
  );

  // GPS COORDINATES
  const latitude = Number(partner.trackingLatitude);
  const longitude = Number(partner.trackingLongitude);

  const customerLatitude = Number(address.latitude);
  const customerLongitude = Number(address.longitude);

  const hasPartnerLocation =
    partner.trackingLatitude !== null &&
    partner.trackingLatitude !== undefined &&
    String(partner.trackingLatitude).trim() !== "" &&
    partner.trackingLongitude !== null &&
    partner.trackingLongitude !== undefined &&
    String(partner.trackingLongitude).trim() !== "" &&
    Number.isFinite(latitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180;

  const hasCustomerLocation =
    address.latitude !== null &&
    address.latitude !== undefined &&
    String(address.latitude).trim() !== "" &&
    address.longitude !== null &&
    address.longitude !== undefined &&
    String(address.longitude).trim() !== "" &&
    Number.isFinite(customerLatitude) &&
    Number.isFinite(customerLongitude) &&
    customerLatitude >= -90 &&
    customerLatitude <= 90 &&
    customerLongitude >= -180 &&
    customerLongitude <= 180;

  const hasCoordinates =
    hasPartnerLocation || hasCustomerLocation;

  const shouldShowMap =
    hasCoordinates && !isCancelled;

  // ETA
  const getETA = () => {
    if (isDelivered) return "Delivered";
    if (isCancelled) return "Cancelled";

    if (!isPartnerAssigned) return "Awaiting assignment";

    if (partner.estimatedDelivery) {
      const date = new Date(partner.estimatedDelivery);

      if (!Number.isNaN(date.getTime())) {
        return date.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
        });
      }
    }

    return "Calculating...";
  };

  // HEADING
  const getHeading = () => {
    if (isDelivered) return "Your Order Has Been Delivered";
    if (isCancelled) return "Your Order Was Cancelled";
    if (isOutForDelivery) return "Your Order Is On The Way";
    if (status === "Preparing") return "Your Order Is Being Prepared";
    if (status === "Confirmed") return "Your Order Is Confirmed";
    if (status === "Ready for Pickup") return "Your Order Is Ready for Pickup";
    if (status === "Picked Up") return "Your Order Has Been Picked Up";

    if (!isPartnerAssigned) return "We're Finding Your Delivery Partner";

    return "Your Order Is Being Processed";
  };

  // INITIALIZE MAP
  useEffect(() => {
    if (!shouldShowMap || !mapContainerRef.current) return;
    if (mapRef.current) return;

    let isMounted = true;
    let mapInstance = null;

    const initializeMap = async () => {
      try {
        const leafletModule = await import("leaflet");
        const L = leafletModule.default || leafletModule;

        if (!isMounted || !mapContainerRef.current) return;

        leafletRef.current = L;

        const map = L.map(mapContainerRef.current, {
          zoomControl: true,
          scrollWheelZoom: true,
        });

        mapInstance = map;
        mapRef.current = map;

        L.tileLayer(
          "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
          {
            attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
            maxZoom: 19,
          }
        ).addTo(map);

        const initialPosition = hasPartnerLocation
          ? [latitude, longitude]
          : [customerLatitude, customerLongitude];

        map.setView(initialPosition, 15);

        if (!isMounted) {
          map.remove();
          mapRef.current = null;
          return;
        }

        setMapLoaded(true);

        requestAnimationFrame(() => {
          if (isMounted && mapRef.current) {
            map.invalidateSize();
          }
        });
      } catch (error) {
        console.error("Leaflet map initialization error:", error);
      }
    };

    initializeMap();

    return () => {
      isMounted = false;

      if (mapInstance) mapInstance.remove();

      if (mapRef.current === mapInstance) {
        mapRef.current = null;
      }

      leafletRef.current = null;
      partnerMarkerRef.current = null;
      customerMarkerRef.current = null;
      routeRef.current = null;

      hasFittedBoundsRef.current = false;
      setMapLoaded(false);
    };
  }, [shouldShowMap]);

  // MARKERS AND ROUTE
  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;

    if (!L || !map || !mapLoaded) return;

    const partnerIcon = L.divIcon({
      className: "",
      html: `
        <div style="
          width:44px;height:44px;background:#16a34a;
          border:4px solid white;border-radius:50%;
          display:flex;align-items:center;justify-content:center;
          box-shadow:0 3px 12px rgba(0,0,0,.25);
          color:white;font-size:21px;
        ">🏍️</div>
      `,
      iconSize: [44, 44],
      iconAnchor: [22, 22],
    });

    const customerIcon = L.divIcon({
      className: "",
      html: `
        <div style="
          width:40px;height:40px;background:#f97316;
          border:4px solid white;border-radius:50%;
          display:flex;align-items:center;justify-content:center;
          box-shadow:0 3px 12px rgba(0,0,0,.25);
          color:white;font-size:19px;
        ">🏠</div>
      `,
      iconSize: [40, 40],
      iconAnchor: [20, 20],
    });

    // PARTNER MARKER
    if (hasPartnerLocation) {
      const position = [latitude, longitude];

      if (partnerMarkerRef.current) {
        partnerMarkerRef.current.setLatLng(position);
      } else {
        partnerMarkerRef.current = L.marker(position, {
          icon: partnerIcon,
        })
          .addTo(map)
          .bindPopup("Delivery Partner");
      }
    } else if (partnerMarkerRef.current) {
      map.removeLayer(partnerMarkerRef.current);
      partnerMarkerRef.current = null;
    }

    // CUSTOMER MARKER
    if (hasCustomerLocation) {
      const position = [customerLatitude, customerLongitude];

      if (customerMarkerRef.current) {
        customerMarkerRef.current.setLatLng(position);
      } else {
        customerMarkerRef.current = L.marker(position, {
          icon: customerIcon,
        })
          .addTo(map)
          .bindPopup("Your Delivery Address");
      }
    } else if (customerMarkerRef.current) {
      map.removeLayer(customerMarkerRef.current);
      customerMarkerRef.current = null;
    }

    // ROUTE
    if (routeRef.current) {
      map.removeLayer(routeRef.current);
      routeRef.current = null;
    }

    if (hasPartnerLocation && hasCustomerLocation) {
      routeRef.current = L.polyline(
        [
          [latitude, longitude],
          [customerLatitude, customerLongitude],
        ],
        {
          color: "#16a34a",
          weight: 4,
          dashArray: "8, 10",
          opacity: 0.8,
        }
      ).addTo(map);
    }

    // FIT BOUNDS
    if (
      hasPartnerLocation &&
      hasCustomerLocation &&
      !hasFittedBoundsRef.current
    ) {
      map.fitBounds(
        [
          [latitude, longitude],
          [customerLatitude, customerLongitude],
        ],
        {
          padding: [55, 55],
          maxZoom: 15,
        }
      );

      hasFittedBoundsRef.current = true;
    } else if (hasPartnerLocation && !hasFittedBoundsRef.current) {
      map.setView([latitude, longitude], 15);
      hasFittedBoundsRef.current = true;
    } else if (hasCustomerLocation && !hasFittedBoundsRef.current) {
      map.setView([customerLatitude, customerLongitude], 15);
      hasFittedBoundsRef.current = true;
    }

    map.invalidateSize();
  }, [
    mapLoaded,
    hasPartnerLocation,
    hasCustomerLocation,
    latitude,
    longitude,
    customerLatitude,
    customerLongitude,
  ]);

  return (
    <section className="bg-white rounded-[32px] border border-gray-100 shadow-sm p-6 lg:p-8">

      {/* HEADER */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <span className="inline-block bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold">
            {status}
          </span>

          <h2 className="mt-4 text-2xl sm:text-3xl font-bold text-gray-900">
            {getHeading()}
          </h2>
        </div>

        <div className="bg-green-50 px-5 py-3 rounded-2xl">
          <div className="flex items-center gap-2 text-green-700 font-semibold">
            <Clock3 size={18} />
            {getETA()}
          </div>
        </div>
      </div>

      {/* MAP */}
      <div className="relative mt-8 h-[350px] sm:h-[420px] rounded-3xl overflow-hidden border border-gray-200">

        {shouldShowMap ? (
          <div
            ref={mapContainerRef}
            className="w-full h-full z-0"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-green-50 to-green-100 flex flex-col items-center justify-center text-center p-6">

            <div className="w-20 h-20 rounded-3xl bg-white shadow-sm flex items-center justify-center">
              {isCancelled ? (
                <MapPin size={34} className="text-red-500" />
              ) : !isPartnerAssigned ? (
                <Bike size={34} className="text-green-600" />
              ) : (
                <Navigation size={34} className="text-green-600" />
              )}
            </div>

            <h3 className="mt-5 text-xl font-bold text-gray-800">
              {isCancelled
                ? "Order Cancelled"
                : !isPartnerAssigned
                ? "Your Delivery Partner Is Being Assigned"
                : "Waiting for Live Location"}
            </h3>

            <p className="mt-2 text-sm text-gray-600 max-w-sm leading-6">
              {isCancelled
                ? "This order has been cancelled."
                : !isPartnerAssigned
                ? "Your order has been received. We will show your delivery partner details and live location here once a partner is assigned."
                : "Your delivery partner has been assigned. The map will become available once GPS coordinates are received."}
            </p>

            {!isCancelled && (
              <div className="mt-5 flex items-center gap-2 text-green-700 text-sm font-semibold">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                {isPartnerAssigned
                  ? "Waiting for GPS"
                  : "Waiting for assignment"}
              </div>
            )}
          </div>
        )}
      </div>

      {/* MAP LEGEND */}
      <div className="flex flex-wrap items-center gap-6 mt-5 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-green-600" />
          Delivery Partner
        </div>

        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-orange-500" />
          Your Location
        </div>
      </div>

      {/* PARTNER INFORMATION */}
      {isPartnerAssigned ? (
        <div className="mt-6 bg-green-50 border border-green-100 rounded-2xl p-5">
          <div className="flex items-center gap-4">

            {partner.profilePhoto ? (
              <img
                src={partner.profilePhoto}
                alt="Delivery partner"
                className="w-14 h-14 rounded-full object-cover"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-green-600 flex items-center justify-center text-white">
                <Bike size={27} />
              </div>
            )}

            <div className="min-w-0">
              <p className="text-xs text-green-700 font-semibold">
                YOUR DELIVERY PARTNER
              </p>

              <h3 className="font-bold text-gray-900 mt-1">
                {partner.name || "Delivery Partner"}
              </h3>

              <p className="text-sm text-gray-600 mt-1">
                {partner.vehicleType || "Delivery Partner"}
                {partner.vehicleNumber
                  ? ` • ${partner.vehicleNumber}`
                  : ""}
              </p>
            </div>

            {partner.phone && (
              <a
                href={`tel:${partner.phone}`}
                className="ml-auto bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl text-sm font-semibold"
              >
                Call
              </a>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-6 bg-orange-50 border border-orange-100 rounded-2xl p-5 flex items-start gap-3">
          <div className="w-11 h-11 shrink-0 rounded-xl bg-white flex items-center justify-center">
            <Truck size={23} className="text-orange-600" />
          </div>

          <div>
            <h3 className="font-bold text-gray-900">
              Delivery partner not assigned yet
            </h3>

            <p className="text-sm text-gray-600 mt-1 leading-6">
              We are arranging a delivery partner for your order.
              Their details will appear here after assignment.
            </p>
          </div>
        </div>
      )}

      {/* GPS STATUS */}
      <div className="mt-5 flex items-center gap-2 text-xs text-gray-400">
        <span
          className={`w-2 h-2 rounded-full ${
            hasPartnerLocation ? "bg-green-500" : "bg-yellow-500"
          }`}
        />

        {hasPartnerLocation
          ? `GPS location received${
              partner.locationUpdatedAt
                ? ` • ${new Date(
                    partner.locationUpdatedAt
                  ).toLocaleTimeString("en-IN")}`
                : ""
            }`
          : isPartnerAssigned
          ? "Waiting for partner GPS location"
          : "GPS tracking will start after partner assignment"}
      </div>
    </section>
  );
}
