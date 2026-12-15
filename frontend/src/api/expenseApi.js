import api from "./axios";

export const getExpenses = async (filters = {}, signal) => {
  const params = Object.fromEntries(
    Object.entries(filters).filter(
      ([, value]) => value !== "" && value !== undefined && value !== null,
    ),
  );

  const response = await api.get("/expenses", {
    params,
    signal,
  });

  return response.data;
};

export const getExpenseById = async (id) => {
  const response = await api.get(`/expenses/${id}`);

  return response.data;
};

export const createExpense = async (expenseData) => {
  const response = await api.post("/expenses", expenseData);

  return response.data;
};

export const updateExpense = async (id, expenseData) => {
  const response = await api.put(`/expenses/${id}`, expenseData);

  return response.data;
};

export const deleteExpense = async (id) => {
  const response = await api.delete(`/expenses/${id}`);

  return response.data;
};
