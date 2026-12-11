import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import ProductCardSkeleton from "@/components/ProductCardSkeleton";

export default function FeaturedProducts({
  products = [],
  loading = false,
}) {
  return (
    <section className="bg-[#F8FAF5] py-14 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5">
        <div className="mb-14 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="font-semibold uppercase tracking-[3px] text-green-600">
              Fresh Picks
            </span>
            <h2 className="mt-3 text-4xl font-bold text-gray-900 lg:text-5xl">
              Popular Products
            </h2>
            <p className="mt-4 max-w-xl leading-7 text-gray-600">
              Discover our most loved fresh vegetables selected by our
              customers every day.
            </p>
          </div>
          <Link
            href="/products"
            className="flex items-center gap-2 font-semibold text-green-600 transition hover:text-green-700"
          >
            View All Products
            <ArrowRight size={20} />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        ) : products.length ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id || product.id} product={product} />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl bg-white p-8 text-center text-gray-500">
            No products are available right now.
          </p>
        )}
      </div>
    </section>
  );
}
