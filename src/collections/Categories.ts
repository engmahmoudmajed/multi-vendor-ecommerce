import type { CollectionConfig, Where } from "payload";

export const Categories: CollectionConfig = {
  slug: "categories",
  access: {
    read: () => true,
  },
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
    },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      index: true,
    },
    {
      name: "color",
      type: "text",
    },
    {
      name: "parent",
      type: "relationship",
      relationTo: "categories",
      hasMany: false,

      // Admin UI: only show top-level categories (no parent), and not itself
      filterOptions: ({ id }) => {
        const conditions: Where[] = [{ parent: { exists: false } }];

        if (id) {
          conditions.push({ id: { not_equals: id } });
        }

        return { and: conditions };
      },

      // Server-side: enforced for every API
      validate: async (value, { req, id }) => {
        if (!value) return true; // top-level category, always fine

        const parentId = typeof value === "object" ? (value as any).id : value;

        if (id && String(parentId) === String(id)) {
          return "A category cannot be its own parent.";
        }

        // The chosen parent must itself be top-level
        const parent = await req.payload.findByID({
          collection: "categories",
          id: parentId,
          depth: 0,
          req,
        });
        if (parent?.parent) {
          return "Subcategories cannot have their own subcategories (max 1 level).";
        }

        // A category that already has children can't become a subcategory
        if (id) {
          const { totalDocs } = await req.payload.count({
            collection: "categories",
            where: { parent: { equals: id } },
            req,
          });
          if (totalDocs > 0) {
            return "This category already has subcategories, so it cannot become a subcategory.";
          }
        }

        return true;
      },
    },
    {
      name: "subcategories",
      type: "join",
      collection: "categories",
      on: "parent",
    },
  ],
};
