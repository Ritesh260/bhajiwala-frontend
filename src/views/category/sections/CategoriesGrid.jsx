import Link from "next/link";
import { ArrowRight } from "lucide-react";
import CategoryCardSkeleton from "@/components/CategoryCardSkeleton";
import CategoryCardImage from "@/components/CategoryCardImage";

export default function CategoriesGrid({ categories = [], loading = false }) {
  return (
    <section className="bg-[#F8FAF5] py-14 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5">
        <div className="mb-14 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="font-semibold uppercase tracking-[3px] text-green-600">
              All Categories
            </span>
            <h2 className="mt-3 text-4xl font-bold text-gray-900 lg:text-5xl">
              Explore Everything Fresh
            </h2>
          </div>
          <p className="max-w-xl leading-7 text-gray-600">
            Browse our available product categories, with each collection
            reflecting the fresh products currently in our catalog.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-7 md:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }, (_, index) => (
              <CategoryCardSkeleton key={index} />
            ))}
          </div>
        ) : categories.length ? (
          <div className="grid grid-cols-2 gap-7 md:grid-cols-3 xl:grid-cols-4">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/products?category=${encodeURIComponent(category.slug)}`}
                className="group overflow-hidden rounded-[28px] border border-gray-200 bg-white transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl"
              >
                <div
                  className={`${category.color} relative flex h-52 items-center justify-center overflow-hidden`}
                >
                  <CategoryCardImage
                    src={category.image}
                    alt={category.name}
                    width={170}
                    height={170}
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
                      View Products
                    </span>
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-green-600 text-white transition group-hover:translate-x-1">
                      <ArrowRight size={18} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl bg-white p-8 text-center text-gray-500">
            No product categories are available right now.
          </p>
        )}
      </div>
    </section>
  );
}
