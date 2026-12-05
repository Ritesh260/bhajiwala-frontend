import api from "./axios";

export const getGalleryItems = async () => {
  const response = await api.get("/gallery");
  const payload = response.data;

  if (payload?.success === false) {
    throw new Error(payload.message || "Unable to load gallery.");
  }

  const items = Array.isArray(payload)
    ? payload
    : payload?.gallery || payload?.items || payload?.data?.gallery;

  if (!Array.isArray(items)) {
    throw new Error("Gallery API returned an unexpected response.");
  }

  return items;
};
