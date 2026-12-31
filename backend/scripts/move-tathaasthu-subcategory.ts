import { PrismaClient } from "@prisma/client";

const SOURCE_SUBCATEGORY_SLUG = "tathaathu-spritual-products";
const TARGET_PARENT_SLUG = "tathaasthu-essence-of-being";

async function main() {
  const apply = process.argv.includes("--apply");
  const prisma = new PrismaClient();

  try {
    const sites = await prisma.site.findMany({
      select: { id: true, code: true, name: true },
      orderBy: { code: "asc" },
    });

    console.log(
      apply
        ? "MODE: APPLY (database will be updated)\n"
        : "MODE: DRY RUN (no changes written; pass --apply to execute)\n",
    );

    for (const site of sites) {
      const [sourceSubcategory, targetParent] = await Promise.all([
        prisma.category.findFirst({
          where: { siteId: site.id, slug: SOURCE_SUBCATEGORY_SLUG },
          select: {
            id: true,
            name: true,
            slug: true,
            parentId: true,
            parent: { select: { id: true, name: true, slug: true } },
            _count: { select: { products: true, catalogProducts: true } },
          },
        }),
        prisma.category.findFirst({
          where: { siteId: site.id, slug: TARGET_PARENT_SLUG },
          select: {
            id: true,
            name: true,
            slug: true,
            parentId: true,
            _count: { select: { children: true, products: true } },
          },
        }),
      ]);

      console.log(`=== Site: ${site.code} (${site.id}) ===`);

      if (!sourceSubcategory || !targetParent) {
        console.log(
          `Skipped: source=${Boolean(sourceSubcategory)}, target=${Boolean(targetParent)}\n`,
        );
        continue;
      }

      const products = await prisma.product.findMany({
        where: {
          siteId: site.id,
          OR: [
            { subcategoryId: sourceSubcategory.id },
            { categories: { some: { categoryId: sourceSubcategory.id } } },
          ],
        },
        select: { id: true, productCode: true, name: true },
        orderBy: { productCode: "asc" },
      });

      console.log(
        `Source subcategory: ${sourceSubcategory.name} (${sourceSubcategory.id})`,
      );
      console.log(
        `Current parent:     ${sourceSubcategory.parent?.name ?? "None"} (${sourceSubcategory.parentId ?? "null"})`,
      );
      console.log(
        `Target parent:      ${targetParent.name} (${targetParent.id})`,
      );
      console.log(`Products (${products.length}):`);
      for (const product of products) {
        console.log(`  - ${product.productCode}: ${product.name} [${product.id}]`);
      }

      if (sourceSubcategory.parentId === targetParent.id) {
        console.log("Already under target parent. No change needed.\n");
        continue;
      }

      if (apply) {
        await prisma.category.update({
          where: { id: sourceSubcategory.id },
          data: {
            parentId: targetParent.id,
            sortOrder: 1,
          },
        });
        console.log(
          `Updated: moved "${sourceSubcategory.name}" under "${targetParent.name}".\n`,
        );
      } else {
        console.log(
          `Would update: parentId ${sourceSubcategory.parentId} -> ${targetParent.id} (sortOrder -> 1)\n`,
        );
      }
    }
  } finally {
    await prisma.$disconnect();
  }
}

void main();
