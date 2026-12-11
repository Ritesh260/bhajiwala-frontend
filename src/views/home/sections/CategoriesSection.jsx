"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { getCategoryList } from "@/api/category_apis";

const images = [
  "/images/hero/leafy.png",
  "/images/home/root.png",
  "/images/home/fruits.png",
  "/images/home/organic.png",
  "/images/home/seasonal.png",
  "/images/home/herbs.png",
];

export default function CategoriesSection() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    let active = true;
    getCategoryList()
      .then((items) => {
        if (active) setCategories(items.slice(0, 6));
      })
      .catch((error) => console.error("Failed to load categories:", error));
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="bg-white py-14 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-14 flex items-center justify-between">
          <div>
            <span className="font-semibold uppercase tracking-wider text-green-600">Categories</span>
            <h2 className="mt-2 text-4xl font-bold text-gray-900">Shop by Category</h2>
          </div>
          <Link href="/category" className="hidden items-center gap-2 font-semibold text-green-600 transition-all hover:gap-3 md:flex">
            View All <ArrowRight size={18} />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-8 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((item, index) => (
            <Link href={`/products?category=${encodeURIComponent(item.slug)}`} key={item._id || item.slug} className="group">
              <div className="rounded-3xl bg-[#F8FAF5] p-6 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl">
                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-white">
                  <img src={item.image || images[index % images.length]} alt={item.name} className="h-16 w-16 object-contain transition group-hover:scale-110" />
                </div>
                <h3 className="mt-6 text-center font-semibold text-gray-800">{item.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
