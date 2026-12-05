import Link from "next/link";
import { ArrowRight } from "lucide-react";
import CategoryCardSkeleton from "@/components/CategoryCardSkeleton";
import CategoryCardImage from "@/components/CategoryCardImage";

export default function PopularCategories({
  categories = [],
  loading = false,
}) {
  const popularCategories = [...categories]
    .sort((left, right) => right.productCount - left.productCount)
    .slice(0, 4);

  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-5">
        <div className="mb-14 text-center">
          <span className="inline-block rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700">
            Popular Categories
          </span>
          <h2 className="mt-5 text-4xl font-bold text-gray-900 lg:text-5xl">
            Shop by Category
          </h2>
          <p className="mx-auto mt-4 max-w-2xl leading-8 text-gray-600">
            Explore the categories with the most fresh products in our current
            catalog.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <CategoryCardSkeleton key={index} compact />
            ))}
          </div>
        ) : popularCategories.length ? (
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {popularCategories.map((category) => (
              <Link
                key={category.id}
                href={`/products?category=${encodeURIComponent(category.slug)}`}
                className="group overflow-hidden rounded-3xl border border-gray-200 bg-white transition-all duration-300 hover:border-green-500 hover:shadow-2xl"
              >
                <div
                  className={`${category.color} relative flex h-48 items-center justify-center overflow-hidden`}
                >
                  <CategoryCardImage
                    src={category.image}
                    alt={category.name}
                    width={150}
                    height={150}
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 transition group-hover:text-green-600">
                    {category.name}
                  </h3>
                  <p className="mt-2 text-gray-500">
                    {category.productCount}{" "}
                    {category.productCount === 1 ? "Product" : "Products"}
                  </p>
                  <div className="mt-6 flex items-center justify-between">
                    <span className="font-semibold text-green-600">
                      Explore
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-600 text-white transition group-hover:translate-x-1">
                      <ArrowRight size={18} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl bg-[#F8FAF5] p-8 text-center text-gray-500">
            Popular categories will appear here when products are available.
          </p>
        )}
      </div>
    </section>
  );
}
