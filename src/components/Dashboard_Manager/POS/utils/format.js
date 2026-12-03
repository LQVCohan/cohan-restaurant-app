export const formatPrice = (n) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(n);

const quantityFormatter = new Intl.NumberFormat("vi-VN");

export const formatOrderItemQuantity = (item) => {
  const quantity = quantityFormatter.format(item?.quantity ?? 1);
  const unit = String(item?.unit || item?.servingVariant?.sellUnit || "").toLowerCase();
  return `${quantity} ${unit === "kg" || unit === "g" ? unit : "phần"}`;
};
