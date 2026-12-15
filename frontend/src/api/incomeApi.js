import api from "./axios";

export const getIncomes = async (filters = {}, signal) => {
  const params = Object.fromEntries(
    Object.entries(filters).filter(
      ([, value]) => value !== "" && value !== undefined && value !== null,
    ),
  );

  const response = await api.get("/incomes", {
    params,
    signal,
  });

  return response.data;
};

export const getIncomeById = async (id) => {
  const response = await api.get(`/incomes/${id}`);

  return response.data;
};

export const createIncome = async (incomeData) => {
  const response = await api.post("/incomes", incomeData);

  return response.data;
};

export const updateIncome = async (id, incomeData) => {
  const response = await api.put(`/incomes/${id}`, incomeData);

  return response.data;
};

export const deleteIncome = async (id) => {
  const response = await api.delete(`/incomes/${id}`);

  return response.data;
};
