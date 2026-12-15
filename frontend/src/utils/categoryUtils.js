export const buildCategoryTree = (categories = []) => {
  const categoryMap = new Map();
  const roots = [];

  categories.forEach((category) => {
    categoryMap.set(category._id, {
      ...category,
      children: [],
    });
  });

  categoryMap.forEach((category) => {
    const parentId = category.parentId?._id || category.parentId;

    if (parentId && categoryMap.has(parentId)) {
      categoryMap.get(parentId).children.push(category);
    } else {
      roots.push(category);
    }
  });

  return roots;
};

// Convert a nested tree into a flat array
export const flattenCategories = (
  categories = [],
  parentPath = "",
  depth = 0,
) => {
  return categories.flatMap((category) => {
    const path = parentPath
      ? `${parentPath} / ${category.name}`
      : category.name;

    return [
      {
        ...category,
        path,
        depth,
      },
      ...flattenCategories(category.children || [], path, depth + 1),
    ];
  });
};

// Retrieve every category ID
export const getAllCategoryIds = (categories = []) => {
  return categories.flatMap((category) => [
    category._id,
    ...getAllCategoryIds(category.children || []),
  ]);
};

// Search categories while preserving their ancestors
export const filterCategoryTree = (categories = [], search = "") => {
  const query = search.trim().toLowerCase();

  if (!query) return categories;

  return categories.reduce((result, category) => {
    const matches = category.name.toLowerCase().includes(query);

    const filteredChildren = filterCategoryTree(category.children || [], query);

    if (matches) {
      result.push(category);
    } else if (filteredChildren.length > 0) {
      result.push({
        ...category,
        children: filteredChildren,
      });
    }

    return result;
  }, []);
};

// Count all descendants of a category
export const countDescendants = (category) => {
  return (category.children || []).reduce(
    (total, child) => total + 1 + countDescendants(child),
    0,
  );
};

// Return the selected category and all its descendants
export const getDescendantIds = (categories = [], categoryId) => {
  const childrenMap = new Map();

  categories.forEach((category) => {
    const parentId = category.parentId?._id || category.parentId || null;

    if (!childrenMap.has(parentId)) {
      childrenMap.set(parentId, []);
    }

    childrenMap.get(parentId).push(category._id);
  });

  const result = new Set();
  const stack = [categoryId];

  while (stack.length > 0) {
    const currentId = stack.pop();

    if (result.has(currentId)) {
      continue;
    }

    result.add(currentId);

    const children = childrenMap.get(currentId) || [];

    stack.push(...children);
  }

  return [...result];
};
