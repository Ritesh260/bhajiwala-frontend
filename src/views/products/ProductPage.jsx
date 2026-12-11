"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import HeroSection from "./sections/HeroSection";
import ProductsToolbar from "./sections/ProductsToolbar";
import SidebarFilter from "./sections/SidebarFilter";
import ProductsGrid from "./sections/ProductsGrid";
import PaginationSection from "./sections/PaginationSection";
import OrderCTASection from "./sections/OrderCTASection";
import {
  getCategoriesFromProducts,
  getProductList,
} from "@/api/product_apis";

const normalizeCategory = (value) =>
  String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function ProductsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedCategory = searchParams.get("category") || "";
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const retryProducts = async () => {
    setLoading(true);
    setError("");

    try {
      setProducts(await getProductList());
    } catch (fetchError) {
      setError(
        fetchError?.response?.data?.message ||
          fetchError?.message ||
          "Unable to load products. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    getProductList()
      .then((productList) => {
        if (!active) return;
        setProducts(productList);
        setError("");
      })
      .catch((fetchError) => {
        if (!active) return;
        setError(
          fetchError?.response?.data?.message ||
            fetchError?.message ||
            "Unable to load products. Please try again."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const visibleProducts = useMemo(() => {
    if (!selectedCategory) return products;

    return products.filter((product) => {
      const category = product.category;
      const categoryValues =
        typeof category === "string"
          ? [category]
          : [category?._id, category?.id, category?.slug, category?.name];

      return categoryValues.some(
        (value) =>
          value && normalizeCategory(value) === normalizeCategory(selectedCategory)
      );
    });
  }, [products, selectedCategory]);
  const categories = useMemo(
    () => getCategoriesFromProducts(products),
    [products]
  );
  const applyCategory = (category) => {
    router.push(
      category
        ? `/products?category=${encodeURIComponent(category)}`
        : "/products",
      { scroll: false }
    );
  };

  return (
    <>
      <HeroSection />
      <section className="bg-[#F8FAF5] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <ProductsToolbar
            productCount={visibleProducts.length}
            loading={loading}
          />
          <div className="mt-10 grid gap-8 lg:grid-cols-4">
            <SidebarFilter
              key={selectedCategory}
              categories={categories}
              selectedCategory={selectedCategory}
              loading={loading}
              onApplyCategory={applyCategory}
            />
            <div className="lg:col-span-3">
              <ProductsGrid
                products={visibleProducts}
                loading={loading}
                error={error}
                onRetry={retryProducts}
              />
              <PaginationSection />
            </div>
          </div>
        </div>
      </section>
      <OrderCTASection />
    </>
  );
}
