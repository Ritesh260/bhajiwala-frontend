"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getFeaturedProducts } from "@/api/product_apis";
import ProductCard from "@/components/ProductCard";
import ProductCardSkeleton from "@/components/ProductCardSkeleton";

export default function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchFeaturedProducts = async () => {
      try {
        const featuredProducts = await getFeaturedProducts();

        if (isMounted) {
          setProducts(featuredProducts);
        }
      } catch (fetchError) {
        if (isMounted) {
          setError(
            fetchError?.response?.data?.message ||
              fetchError?.message ||
              "Unable to load featured products."
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchFeaturedProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="py-14 sm:py-20 lg:py-24 bg-[#F8FAF5]">
      <div className="max-w-7xl mx-auto px-5">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-14">
          <div>
            <span className="uppercase tracking-[3px] text-green-600 font-semibold">
              Fresh Picks
            </span>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mt-3">
              Featured Products
            </h2>
            <p className="text-gray-600 mt-4 max-w-xl leading-7">
              Discover fresh vegetables selected for you every day.
            </p>
          </div>

          <Link
            href="/products"
            className="flex items-center gap-2 text-green-600 font-semibold hover:text-green-700 transition"
          >
            View All Products
            <ArrowRight size={20} />
          </Link>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-7">
            {[1, 2, 3, 4].map((item) => (
              <ProductCardSkeleton key={item} />
            ))}
          </div>
        ) : error ? (
          <p role="alert" className="rounded-2xl bg-white p-6 text-center text-red-600">
            {error}
          </p>
        ) : products.length ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-7">
            {products.map((product) => (
              <ProductCard
                key={product._id || product.id}
                product={product}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl bg-white p-6 text-center text-gray-500">
            No products are available right now.
          </p>
        )}
      </div>
    </section>
  );
}
