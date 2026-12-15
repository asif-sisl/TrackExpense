const buildCategoryTree = (categories) => {
  const categoryMap = new Map();
  const tree = [];

  categories.forEach((category) => {
    categoryMap.set(String(category._id), {
      ...category,
      children: [],
    });
  });

  categories.forEach((category) => {
    const node = categoryMap.get(String(category._id));

    if (category.parentId) {
      const parent = categoryMap.get(String(category.parentId));

      if (parent) {
        parent.children.push(node);
      }
    } else {
      tree.push(node);
    }
  });

  return tree;
};

const getDescendantIds = (categoryId, categories) => {
  const childrenMap = new Map();

  categories.forEach((category) => {
    if (!category.parentId) return;

    const parentId = String(category.parentId);

    if (!childrenMap.has(parentId)) {
      childrenMap.set(parentId, []);
    }

    childrenMap.get(parentId).push(String(category._id));
  });

  const result = [];
  const visited = new Set();
  const stack = [String(categoryId)];

  while (stack.length > 0) {
    const currentId = stack.pop();

    if (visited.has(currentId)) continue;

    visited.add(currentId);
    result.push(currentId);

    const children = childrenMap.get(currentId) || [];

    stack.push(...children);
  }

  return result;
};

const getCategoryPath = (categoryId, categories) => {
  const categoryMap = new Map(
    categories.map((category) => [String(category._id), category]),
  );

  const path = [];
  const visited = new Set();

  let current = categoryMap.get(String(categoryId));

  while (current) {
    const currentId = String(current._id);

    if (visited.has(currentId)) break;

    visited.add(currentId);

    path.unshift({
      _id: current._id,
      name: current.name,
    });

    current = current.parentId
      ? categoryMap.get(String(current.parentId))
      : null;
  }

  return path;
};

module.exports = {
  buildCategoryTree,
  getDescendantIds,
  getCategoryPath,
};
