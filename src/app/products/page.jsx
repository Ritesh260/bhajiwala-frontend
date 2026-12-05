import { Suspense } from "react";
import ProductPage from "@/views/products/ProductPage";
import ProductCardSkeleton from "@/components/ProductCardSkeleton";

export const metadata = {
  title: "Fresh Vegetables | BhajiWala",
  description:
    "Buy fresh vegetables online at the best prices with fast doorstep delivery.",
};

export default function Page() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#F8FAF5] py-32">
          <div className="mx-auto grid max-w-7xl gap-8 px-6 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        </main>
      }
    >
      <ProductPage />
    </Suspense>
  );
}