import api from "./axios";

export const getPublicStoreSettings = async () => {
  const response = await api.get("/store-settings");
  return response.data?.settings || {};
};

export const getPublicDeliverySettings = async () => {
  const response = await api.get("/delivery-settings");
  return response.data?.settings || {};
};
