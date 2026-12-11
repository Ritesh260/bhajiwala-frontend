"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { getGalleryItems } from "@/api/gallery_apis";

export default function ShopGallerySection() {
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getGalleryItems()
      .then((items) => {
        if (active) setGallery(items);
      })
      .catch((error) => console.error("Failed to load shop gallery:", error))
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="bg-[#F8FAF5] py-14 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-16 text-center">
          <span className="font-semibold uppercase tracking-[4px] text-green-600">
            Gallery
          </span>
          <h2 className="mt-4 text-4xl font-bold sm:text-5xl">Our Shop Gallery</h2>
        </div>

        {loading ? (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3" aria-label="Loading gallery">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="h-80 animate-pulse rounded-3xl bg-gray-200" />
            ))}
          </div>
        ) : gallery.length ? (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {gallery.map((item) => (
              <div key={item._id} className="group overflow-hidden rounded-3xl shadow-md">
                <Image
                  src={item.image}
                  alt={item.alt || item.title || "BhajiWala shop gallery"}
                  width={800}
                  height={640}
                  className="h-80 w-full object-cover transition duration-500 group-hover:scale-110"
                />
                {item.title && (
                  <div className="bg-white px-5 py-4">
                    <h3 className="font-semibold text-gray-900">{item.title}</h3>
                    {item.caption && <p className="mt-1 text-sm text-gray-600">{item.caption}</p>}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl bg-white p-8 text-center text-gray-500">
            Shop photos will appear here soon.
          </p>
        )}
      </div>
    </section>
  );
}
