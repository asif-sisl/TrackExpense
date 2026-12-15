const toPaise = (amount) => {
  if (typeof amount !== "number" && typeof amount !== "string") {
    throw new Error("Invalid transaction amount");
  }

  const value = String(amount).trim();

  if (!/^\d+(\.\d{1,2})?$/.test(value)) {
    throw new Error(
      "Amount must be positive and have at most two decimal places",
    );
  }

  const [rupees, decimals = ""] = value.split(".");

  const paise = Number(rupees) * 100 + Number(decimals.padEnd(2, "0"));

  if (!Number.isSafeInteger(paise) || paise <= 0) {
    throw new Error("Amount must be a valid positive value");
  }

  return paise;
};

const toRupees = (amountInPaise) => {
  return amountInPaise / 100;
};

module.exports = {
  toPaise,
  toRupees,
};
