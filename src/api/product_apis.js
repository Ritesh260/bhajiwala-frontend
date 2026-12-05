import api from "./axios";

// Get all products
export const getProducts = async () => {
  try {
    const response = await api.get("/products");
    return response.data;
  } catch (error) {
    console.error("Failed to fetch products:", error);

    throw error;
  }
};

export const getProductList = async () => {
  const response = await getProducts();

  if (response?.success === false) {
    throw new Error(response.message || "Unable to load products.");
  }
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.products)) return response.products;
  if (Array.isArray(response?.data?.products)) return response.data.products;

  throw new Error("Products API returned an unexpected response.");
};

export const getFeaturedProducts = async (limit = 4) => {
  const products = await getProductList();
  const featuredProducts = products.filter(
    (product) => product.featured || product.isFeatured
  );

  return (featuredProducts.length ? featuredProducts : products).slice(0, limit);
};

export const getCategoriesFromProducts = (products = []) => {
  const categories = new Map();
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

  products.forEach((product) => {
    if (!product?.category) return;

    const category =
      typeof product.category === "string"
        ? { name: product.category }
        : product.category;
    const name = category.name || "Other";
    const id = String(category._id || category.id || category.slug || name);
    const existing = categories.get(id);

    if (existing) {
      existing.productCount += 1;
      return;
    }

    const slug =
      category.slug ||
      name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    const categoryImage = Array.isArray(category.image)
      ? category.image[0]
      : category.image;
    const fallbackImage = Array.isArray(category.images)
      ? category.images[0]
      : null;
    const image =
      (typeof categoryImage === "string" && categoryImage) ||
      categoryImage?.url ||
      (typeof fallbackImage === "string" && fallbackImage) ||
      fallbackImage?.url ||
      "/images/category/category.png";

    categories.set(id, {
      id,
      name,
      slug,
      image,
      productCount: 1,
      color: colors[categories.size % colors.length],
    });
  });

  return Array.from(categories.values());
};

// Get product by slug
export const getProductBySlug = async (slug) => {
  try {
    const response = await api.get(`/products/slug/${slug}`);
    return response.data;
  } catch (error) {
    console.error("Failed to fetch product by slug:", error);
    throw error;
  }
};