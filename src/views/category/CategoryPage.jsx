"use client";

import { useCallback, useEffect, useState } from "react";
import HeroSection from "./sections/HeroSection";
import PopularCategories from "./sections/PopularCategories";
import CategoriesGrid from "./sections/CategoriesGrid";
import CategoryBanner from "./sections/CategoryBanner";
import FeaturedProducts from "./sections/FeaturedProducts";
import OrderCTASection from "./sections/OrderCTASection";
import { getCategoryList } from "@/api/category_apis";
import { getProductList } from "@/api/product_apis";

const colors = [
  "bg-green-100",
  "bg-orange-100",
  "bg-red-100",
  "bg-emerald-100",
  "bg-yellow-100",
  "bg-lime-100",
  "bg-stone-100",
  "bg-cyan-100",
];

export default function CategoriesPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [categoryResult, productResult] = await Promise.allSettled([
        getCategoryList(),
        getProductList(),
      ]);
      if (categoryResult.status === "rejected") throw categoryResult.reason;
      const categoryList = categoryResult.value;
      const productList = productResult.status === "fulfilled" ? productResult.value : [];
      const featuredProducts = productList.filter(
        (product) => product.featured || product.isFeatured
      );
      const productCounts = new Map();

      productList.forEach((product) => {
        const productCategory = product.category;
        const categoryId = String(
          typeof productCategory === "string"
            ? productCategory
            : productCategory?._id || productCategory?.id || productCategory?.slug || productCategory?.name?.toLowerCase() || ""
        );
        if (categoryId) {
          productCounts.set(categoryId, (productCounts.get(categoryId) || 0) + 1);
        }
      });

      setProducts((featuredProducts.length ? featuredProducts : productList).slice(0, 4));
      setCategories(
        categoryList.map((category, index) => ({
          id: String(category._id || category.id || category.slug),
          name: category.name,
          slug: category.slug,
          image: category.image || "/images/category/category.png",
          productCount: productCounts.get(String(category._id || category.id)) ||
            productCounts.get(String(category.slug)) ||
            productCounts.get(String(category.name).toLowerCase()) || 0,
          color: colors[index % colors.length],
        }))
      );
    } catch (fetchError) {
      setError(
        fetchError?.response?.data?.message ||
          fetchError?.message ||
          "Unable to load categories right now."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(loadCatalog, 0);
    return () => window.clearTimeout(timer);
  }, [loadCatalog]);

  return (
    <>
      <HeroSection
        categoryCount={categories.length}
        productCount={categories.reduce((total, category) => total + category.productCount, 0)}
        loading={loading}
      />
      {error && (
        <div role="alert" className="mx-auto mt-8 max-w-7xl rounded-2xl border border-red-100 bg-white p-6 text-center text-red-600">
          <p>{error}</p>
          <button type="button" onClick={loadCatalog} className="mt-4 rounded-xl bg-green-600 px-5 py-2.5 font-semibold text-white transition hover:bg-green-700">
            Try Again
          </button>
        </div>
      )}
      <PopularCategories categories={categories} loading={loading} />
      <CategoriesGrid categories={categories} loading={loading} />
      <CategoryBanner />
      <FeaturedProducts products={products} loading={loading} />
      <OrderCTASection />
    </>
  );
}
