"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { Heart, Loader2, ShoppingCart } from "lucide-react";
import { getProductBySlug } from "@/api/product_apis";
import { addToCart } from "@/api/cart_apis";
import { addToWishlist } from "@/api/wishlist_apis";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params?.slug;
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cartLoading, setCartLoading] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [loadedImageSrc, setLoadedImageSrc] = useState("");
  const [failedImageSrc, setFailedImageSrc] = useState("");

  useEffect(() => {
    if (!slug) return;

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getProductBySlug(slug);

        const productData = data.product || data.data?.product;
        setProduct(productData);
        setSelectedVariantId(productData?.variants?.[0]?._id || "");
      } catch (error) {
        console.error("Product detail error:", error);

        setError(
          error?.response?.data?.message ||
            "Failed to load product"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [slug]);

  const requireLogin = () => {
    if (authLoading) return false;

    if (!isAuthenticated) {
      router.push(
        `/login?redirect=${encodeURIComponent(
          window.location.pathname + window.location.search
        )}`
      );
      return false;
    }

    return true;
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F8FAF5] py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid animate-pulse gap-8 rounded-3xl bg-white p-5 shadow-sm sm:p-8 lg:grid-cols-2 lg:gap-12">
            <div className="min-h-[320px] rounded-3xl bg-gray-200 sm:min-h-[500px]" />
            <div className="flex flex-col justify-center space-y-6 py-4">
              <div className="h-5 w-32 rounded bg-gray-200" />
              <div className="h-10 w-3/4 rounded bg-gray-200" />
              <div className="h-5 w-full rounded bg-gray-100" />
              <div className="h-5 w-2/3 rounded bg-gray-100" />
              <div className="h-10 w-40 rounded bg-gray-200" />
              <div className="flex gap-3">
                <div className="h-14 w-24 rounded-xl bg-gray-100" />
                <div className="h-14 w-24 rounded-xl bg-gray-100" />
              </div>
              <div className="h-14 w-full rounded-2xl bg-gray-200" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-red-500">
          {error || "Product not found"}
        </p>
      </div>
    );
  }

  const productImage = (() => {
    const images = Array.isArray(product.images)
      ? product.images
      : [product.image];
    const image = images.find((item) =>
      typeof item === "string"
        ? item.trim() !== ""
        : typeof item?.url === "string" && item.url.trim() !== ""
    );

    return typeof image === "string" ? image : image?.url || null;
  })();
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const selectedVariant =
    variants.find(
      (variant) => String(variant._id) === String(selectedVariantId)
    ) || null;
  const priceData = selectedVariant || product;
  const price =
    priceData.discountPrice > 0
      ? priceData.discountPrice
      : priceData.price || 0;
  const isOutOfStock =
    product.stock !== undefined && Number(product.stock) <= 0;
  const imageFailed = failedImageSrc === productImage;
  const imageLoading =
    Boolean(productImage) && !imageFailed && loadedImageSrc !== productImage;

  const handleAddToCart = async () => {
    if (!requireLogin()) return;

    if (variants.length && !selectedVariant) {
      showToast("Please select a quantity.", "error");
      return;
    }
    if (isOutOfStock) {
      showToast("This product is out of stock.", "error");
      return;
    }

    try {
      setCartLoading(true);
      const response = await addToCart(
        product._id,
        1,
        selectedVariant?._id || null
      );
      showToast(response.message || "Added to cart successfully.");
      window.dispatchEvent(new Event("cartUpdated"));
    } catch (addError) {
      showToast(
        addError?.response?.data?.message || "Unable to add product to cart.",
        "error"
      );
    } finally {
      setCartLoading(false);
    }
  };

  const handleAddToWishlist = async () => {
    if (!requireLogin()) return;

    try {
      setWishlistLoading(true);
      const response = await addToWishlist(product._id);
      showToast(response.message || "Added to wishlist successfully.");
      window.dispatchEvent(new Event("wishlistUpdated"));
    } catch (addError) {
      showToast(
        addError?.response?.data?.message || "Unable to add to wishlist.",
        "error"
      );
    } finally {
      setWishlistLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F8FAF5] py-16">
      <div className="max-w-7xl mx-auto px-6">

        <div className="grid lg:grid-cols-2 gap-12 bg-white rounded-3xl p-8 shadow-sm">

          {/* IMAGE */}

          <div className="relative min-h-[500px] bg-[#F8FAF5] rounded-3xl flex items-center justify-center overflow-hidden">

            {productImage && !imageFailed ? (
              <>
                {imageLoading && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-12 animate-pulse rounded-3xl bg-gray-200"
                  />
                )}
                <Image
                  src={productImage}
                  alt={product.name}
                  width={500}
                  height={500}
                  onLoad={() => setLoadedImageSrc(productImage)}
                  onError={() => setFailedImageSrc(productImage)}
                  className={`object-contain transition-opacity duration-200 ${
                    imageLoading ? "opacity-0" : "opacity-100"
                  }`}
                />
              </>
            ) : (
              <p className="text-gray-500">
                Image unavailable
              </p>
            )}

          </div>

          {/* CONTENT */}

          <div className="flex flex-col justify-center">

            <p className="text-green-600 font-semibold">
              {typeof product.category === "string"
                ? product.category
                : product.category?.name}
            </p>

            <h1 className="text-4xl font-bold text-gray-900 mt-3">
              {product.name}
            </h1>

            <p className="text-gray-600 mt-5">
              {product.shortDescription}
            </p>

            <div className="mt-6">

              <span className="text-4xl font-bold text-gray-900">
                ₹{price}
              </span>

              <span className="text-gray-500 ml-2">
                / {priceData.unitValue || 1} {priceData.unit || "Kg"}
              </span>

            </div>

            {priceData.discountPrice > 0 && (
              <p className="text-gray-400 line-through mt-2">
                ₹{priceData.price}
              </p>
            )}

            {/* VARIANTS */}

            {variants.length > 0 && (
              <div className="mt-8">

                <h3 className="font-bold text-lg">
                  Available Quantities
                </h3>

                <div className="flex flex-wrap gap-3 mt-4">

                  {variants.map((variant) => (
                    <button
                      key={variant._id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant._id)}
                      className={`rounded-xl border px-4 py-3 ${
                        selectedVariantId === variant._id
                          ? "border-green-600 bg-green-600 text-white"
                          : "border-green-200 bg-green-50 text-green-700"
                      }`}
                    >
                      {variant.unitValue} {variant.unit}
                      <br />
                      <span className="font-bold">
                        ₹
                        {variant.discountPrice > 0
                          ? variant.discountPrice
                          : variant.price}
                      </span>
                    </button>
                  ))}

                </div>

              </div>
            )}

            {/* STOCK */}

            <p className="mt-6 text-sm">
              {isOutOfStock ? (
                <span className="font-semibold text-red-500">Out of Stock</span>
              ) : product.stock === undefined ? (
                <span className="font-medium text-gray-500">
                  Stock availability confirmed at checkout
                </span>
              ) : (
                <span className="text-green-600 font-semibold">
                  In Stock
                </span>
              )}
            </p>

            {/* CART */}

            <div className="mt-8 flex gap-3">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={authLoading || cartLoading || isOutOfStock}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-green-600 py-4 text-lg font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {cartLoading ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <ShoppingCart size={20} />
                )}
                Add to Cart
              </button>
              <button
                type="button"
                onClick={handleAddToWishlist}
                disabled={authLoading || wishlistLoading}
                aria-label="Add product to wishlist"
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-red-100 bg-red-50 text-red-600 transition hover:bg-red-100 disabled:opacity-50"
              >
                {wishlistLoading ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <Heart size={20} />
                )}
              </button>
            </div>

          </div>

        </div>

        {/* DESCRIPTION */}

        {product.description && (
          <div className="mt-10 bg-white rounded-3xl p-8">
            <h2 className="text-2xl font-bold">
              About {product.name}
            </h2>

            <p className="text-gray-600 mt-4 leading-7">
              {product.description}
            </p>
          </div>
        )}

      </div>
    </main>
  );
}