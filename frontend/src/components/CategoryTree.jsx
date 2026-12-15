import {
  ChevronRight,
  ChevronDown,
  Folder,
  FolderOpen,
  Plus,
  Pencil,
  Trash2,
} from "lucide-react";

const CategoryNode = ({
  category,
  expandedIds,
  onToggle,
  onAddChild,
  onEdit,
  onDelete,
  searching = false,
  depth = 0,
  parentPath = "",
}) => {
  const children = category.children || [];
  const hasChildren = children.length > 0;

  const isExpanded = searching || expandedIds.has(category._id);

  const path = parentPath ? `${parentPath} / ${category.name}` : category.name;

  const categoryWithPath = {
    ...category,
    path,
  };

  return (
    <div>
      {/* Category row */}
      <div
        className="group flex min-h-14
          items-center gap-2 border-b
          border-slate-100 py-2 pr-3
          transition-colors hover:bg-slate-50"
        style={{
          paddingLeft: 12 + Math.min(depth, 10) * 20,
        }}
      >
        {/* Expand / collapse button */}
        {hasChildren ? (
          <button
            type="button"
            onClick={() => onToggle(category._id)}
            disabled={searching}
            aria-expanded={isExpanded}
            aria-label={
              isExpanded
                ? `Collapse ${category.name}`
                : `Expand ${category.name}`
            }
            className="flex h-7 w-7 shrink-0
              items-center justify-center
              rounded text-slate-500
              hover:bg-slate-200"
          >
            {isExpanded ? (
              <ChevronDown size={18} />
            ) : (
              <ChevronRight size={18} />
            )}
          </button>
        ) : (
          <span className="h-7 w-7 shrink-0" />
        )}

        {/* Folder icon */}
        {isExpanded && hasChildren ? (
          <FolderOpen
            size={20}
            className={
              depth === 0
                ? "shrink-0 text-primary-600"
                : "shrink-0 text-amber-500"
            }
          />
        ) : (
          <Folder
            size={20}
            className={
              depth === 0
                ? "shrink-0 text-primary-600"
                : "shrink-0 text-amber-500"
            }
          />
        )}

        {/* Category name */}
        <div className="min-w-0 flex-1">
          <div
            className="flex flex-wrap
            items-center gap-2"
          >
            <span
              title={path}
              className={`break-all text-sm
                ${
                  depth === 0
                    ? "font-semibold text-slate-900"
                    : "font-medium text-slate-700"
                }`}
            >
              {category.name}
            </span>

            {depth === 0 && (
              <span
                className="hidden rounded
                bg-primary-50 px-2 py-0.5
                text-xs text-primary-700 sm:inline"
              >
                Root
              </span>
            )}
          </div>

          {hasChildren && (
            <p
              className="mt-0.5 text-xs
              text-slate-400"
            >
              {children.length}{" "}
              {children.length === 1 ? "subcategory" : "subcategories"}
            </p>
          )}
        </div>

        {/* Action buttons */}
        <div
          className="flex shrink-0
          items-center gap-1"
        >
          <button
            type="button"
            title="Add subcategory"
            aria-label={`Add subcategory to ${category.name}`}
            onClick={() => onAddChild(categoryWithPath)}
            className="rounded-lg p-2
              text-slate-500 hover:bg-primary-50
              hover:text-primary-600"
          >
            <Plus size={17} />
          </button>

          <button
            type="button"
            title="Rename category"
            aria-label={`Rename ${category.name}`}
            onClick={() => onEdit(categoryWithPath)}
            className="rounded-lg p-2
              text-slate-500 hover:bg-blue-50
              hover:text-blue-600"
          >
            <Pencil size={16} />
          </button>

          <button
            type="button"
            title="Delete category"
            aria-label={`Delete ${category.name}`}
            onClick={() => onDelete(categoryWithPath)}
            className="rounded-lg p-2
              text-slate-500 hover:bg-red-50
              hover:text-red-600"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Recursive rendering of children */}
      {hasChildren && isExpanded && (
        <div>
          {children.map((child) => (
            <CategoryNode
              key={child._id}
              category={child}
              expandedIds={expandedIds}
              onToggle={onToggle}
              onAddChild={onAddChild}
              onEdit={onEdit}
              onDelete={onDelete}
              searching={searching}
              depth={depth + 1}
              parentPath={path}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const CategoryTree = ({
  categories = [],
  expandedIds,
  onToggle,
  onAddChild,
  onEdit,
  onDelete,
  searching = false,
}) => {
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[340px]">
        {categories.map((category) => (
          <CategoryNode
            key={category._id}
            category={category}
            expandedIds={expandedIds}
            onToggle={onToggle}
            onAddChild={onAddChild}
            onEdit={onEdit}
            onDelete={onDelete}
            searching={searching}
          />
        ))}
      </div>
    </div>
  );
};

export default CategoryTree;
