import api from "./axios";

export const getCategories = async (type = "expense") => {
  const response = await api.get("/categories", {
    params: { type },
  });

  return response.data;
};

export const getCategoryTree = async (type = "expense") => {
  const response = await api.get("/categories/tree", {
    params: { type },
  });

  return response.data;
};

export const createCategory = async (categoryData) => {
  const response = await api.post("/categories", categoryData);

  return response.data;
};

export const updateCategory = async (id, categoryData) => {
  const response = await api.put(`/categories/${id}`, categoryData);

  return response.data;
};

export const deleteCategory = async (id) => {
  const response = await api.delete(`/categories/${id}`);

  return response.data;
};
