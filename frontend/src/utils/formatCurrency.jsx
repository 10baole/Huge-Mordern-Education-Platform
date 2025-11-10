export  function formatCurrency(value) {
    if (value == null || value === "") return "";
    const number = typeof value === "number" ? value : Number(String(value).replace(/[^0-9.-]+/g, ""));
    if (Number.isNaN(number)) return String(value);
    if (number === 0) return "Miễn phí";
    return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(number);
  };
