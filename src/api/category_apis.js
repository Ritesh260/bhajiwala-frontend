import api from "./axios";

export const getCategoryList = async () => {
  const response = await api.get("/categories");
  const payload = response.data;

  if (payload?.success === false) {
    throw new Error(payload.message || "Unable to load categories.");
  }

  const categories = Array.isArray(payload)
    ? payload
    : payload?.categories || payload?.data?.categories;

  if (!Array.isArray(categories)) {
    throw new Error("Categories API returned an unexpected response.");
  }

  return categories.filter(
    (category) => category.status !== "Inactive" && category.status !== "Draft"
  );
};
