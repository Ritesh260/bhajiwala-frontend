import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import ProductCardSkeleton from "@/components/ProductCardSkeleton";

export default function ProductsGrid({
  products = [],
  loading = false,
  error = "",
  onRetry,
}) {
  if (loading) {
    return (
      <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-3xl border border-red-100 bg-white p-8 text-center"
      >
        <p className="text-red-600">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 rounded-xl bg-green-600 px-4 sm:px-6 py-3 font-semibold text-white transition hover:bg-green-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!products.length) {
    return (
      <div className="rounded-3xl bg-white p-8 text-center text-gray-500">
        <p>No products found.</p>
        <Link
          href="/products"
          className="mt-4 inline-flex font-semibold text-green-700 hover:text-green-800"
        >
          View all products
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
      {products.map((product) => (
        <ProductCard
          key={product._id || product.id}
          product={product}
        />
      ))}
    </div>
  );
}
