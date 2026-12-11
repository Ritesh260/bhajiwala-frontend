import Link from "next/link";
import { ShoppingCart, Leaf, ArrowRight } from "lucide-react";

export default function EmptyCart() {
  return (
    <section className="min-h-[70vh] flex items-center justify-center bg-[#F8FAF5] pt-48 pb-16 md:pt-36 lg:pb-20">
      <div className="max-w-xl mx-auto px-5 text-center">

        {/* Icon */}
        <div className="mx-auto w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-green-100 flex items-center justify-center">
          <ShoppingCart
            size={60}
            className="text-green-600 w-11 h-11 sm:w-[60px] sm:h-[60px]"
          />
        </div>

        {/* Content */}
        <h1 className="mt-6 sm:mt-8 text-2xl sm:text-4xl font-extrabold text-gray-900">
          Your Cart Is Empty
        </h1>

        <p className="mt-3 sm:mt-4 text-gray-600 text-sm sm:text-lg leading-7 sm:leading-8">
          Looks like you haven&apos;t added any fresh vegetables yet.
          Explore our products and fill your cart with healthy choices.
        </p>

        {/* Small Badge */}
        <div className="mt-5 sm:mt-6 inline-flex items-center gap-2 bg-green-100 text-green-700 px-4 sm:px-5 py-2.5 sm:py-3 rounded-full text-xs sm:text-base font-semibold">
          <Leaf size={18} className="shrink-0" />
          Fresh vegetables waiting for you
        </div>

        {/* Button */}
        <div>
          <Link
            href="/products"
            className="mt-6 sm:mt-8 inline-flex items-center gap-3 bg-green-600 hover:bg-green-700 text-white px-8 py-3.5 sm:py-4 rounded-full text-sm sm:text-base font-semibold transition"
          >
            Start Shopping
            <ArrowRight size={20} />
          </Link>
        </div>

      </div>
    </section>
  );
}