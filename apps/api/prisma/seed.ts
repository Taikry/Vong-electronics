import fs from 'node:fs';
import { PrismaClient, StaffRoleCode } from '@prisma/client';
import bcrypt from 'bcryptjs';
import {
  ALL_PERMISSIONS,
  DEFAULT_PRODUCT_CATEGORIES,
  OFFICIAL_BUSINESS_DEFAULTS,
  ROLE_PERMISSION_MATRIX,
  STAFF_ROLES
} from '@vong/shared';
import { loadLocalEnvFiles } from '../src/config/env.js';

loadLocalEnvFiles();
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding VONG ELECTRONICS base configuration...');

  // 1. Seed Permissions
  for (const code of ALL_PERMISSIONS) {
    await prisma.permission.upsert({
      where: { code },
      update: {},
      create: { code, description: code.replace(':', ' ') }
    });
  }

  // 2. Seed Roles & RolePermissions
  const roleTitles: Record<(typeof STAFF_ROLES)[number], { name: string; desc: string }> = {
    ADMINISTRATOR: { name: 'Administrator', desc: 'Full system access' },
    MANAGER: { name: 'Manager', desc: 'Operations, inventory, orders, repairs, reports' },
    SALES_STAFF: { name: 'Sales Staff', desc: 'Orders, catalog view, customer support' },
    REPAIR_TECHNICIAN: { name: 'Repair Technician', desc: 'Repair diagnostics, parts, status updates' }
  };

  for (const roleCode of STAFF_ROLES) {
    const role = await prisma.role.upsert({
      where: { code: roleCode as StaffRoleCode },
      update: { name: roleTitles[roleCode].name, description: roleTitles[roleCode].desc },
      create: {
        code: roleCode as StaffRoleCode,
        name: roleTitles[roleCode].name,
        description: roleTitles[roleCode].desc
      }
    });

    const perms = await prisma.permission.findMany({
      where: { code: { in: [...ROLE_PERMISSION_MATRIX[roleCode]] } }
    });

    for (const perm of perms) {
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId: perm.id } },
        update: {},
        create: { roleId: role.id, permissionId: perm.id }
      });
    }
  }

  // 3. Seed Official Business Settings (only supplied facts; unknown details remain null)
  await prisma.businessSetting.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      businessName: OFFICIAL_BUSINESS_DEFAULTS.businessName,
      taglineKm: OFFICIAL_BUSINESS_DEFAULTS.taglineKm,
      taglineEn: OFFICIAL_BUSINESS_DEFAULTS.taglineEn,
      phone: OFFICIAL_BUSINESS_DEFAULTS.phone,
      telegramUrl: OFFICIAL_BUSINESS_DEFAULTS.telegramUrl,
      facebookUrl: OFFICIAL_BUSINESS_DEFAULTS.facebookUrl,
      googleMapsUrl: OFFICIAL_BUSINESS_DEFAULTS.googleMapsUrl,
      defaultLanguage: OFFICIAL_BUSINESS_DEFAULTS.defaultLanguage,
      defaultCurrency: OFFICIAL_BUSINESS_DEFAULTS.defaultCurrency,
      exchangeRateKhr: OFFICIAL_BUSINESS_DEFAULTS.exchangeRateKhr,
      defaultDeliveryFeeUsd: OFFICIAL_BUSINESS_DEFAULTS.defaultDeliveryFeeUsd
    }
  });

  // 4. Seed Official Product Categories & Subcategories (zero fabricated products)
  for (const rootCat of DEFAULT_PRODUCT_CATEGORIES) {
    const parent = await prisma.category.upsert({
      where: { slug: rootCat.slug },
      update: {
        nameKm: rootCat.nameKm,
        nameEn: rootCat.nameEn,
        sortOrder: rootCat.sortOrder
      },
      create: {
        slug: rootCat.slug,
        nameKm: rootCat.nameKm,
        nameEn: rootCat.nameEn,
        sortOrder: rootCat.sortOrder
      }
    });

    if (rootCat.children) {
      for (const child of rootCat.children) {
        await prisma.category.upsert({
          where: { slug: child.slug },
          update: {
            nameKm: child.nameKm,
            nameEn: child.nameEn,
            parentId: parent.id,
            sortOrder: child.sortOrder
          },
          create: {
            slug: child.slug,
            nameKm: child.nameKm,
            nameEn: child.nameEn,
            parentId: parent.id,
            sortOrder: child.sortOrder
          }
        });
      }
    }
  }

  // 4.5 Seed Verified VONG ELECTRONICS Telegram Channel Products (@vongelectronic)
  interface TelegramCatalogItem {
    sku: string;
    slug: string;
    nameKm: string;
    nameEn: string;
    shortDescKm: string;
    shortDescEn: string;
    categorySlug: string;
    brand: { slug: string; name: string } | null;
    regularPriceUsd: number;
    isFeatured: boolean;
    isPopular: boolean;
    stockQuantity: number;
    imageUrls: string[];
    specs: Array<{
      specKeyKm: string;
      specKeyEn: string;
      specValueKm: string;
      specValueEn: string;
    }>;
  }

  const catalogUrl = new URL('./telegram-catalog.json', import.meta.url);
  if (fs.existsSync(catalogUrl)) {
    const catalog = JSON.parse(fs.readFileSync(catalogUrl, 'utf8')) as TelegramCatalogItem[];
    let createdCount = 0;

    for (const item of catalog) {
      const existingProduct = await prisma.product.findUnique({ where: { sku: item.sku } });
      if (existingProduct) continue;

      const category = await prisma.category.findUnique({ where: { slug: item.categorySlug } });
      if (!category) continue;

      let brandId: string | null = null;
      if (item.brand) {
        const brand = await prisma.brand.upsert({
          where: { slug: item.brand.slug },
          update: { name: item.brand.name },
          create: { slug: item.brand.slug, name: item.brand.name }
        });
        brandId = brand.id;
      }

      await prisma.product.create({
        data: {
          sku: item.sku,
          slug: item.slug,
          nameKm: item.nameKm,
          nameEn: item.nameEn,
          shortDescKm: item.shortDescKm,
          shortDescEn: item.shortDescEn,
          descriptionKm: item.shortDescKm,
          descriptionEn: item.shortDescEn,
          categoryId: category.id,
          brandId,
          regularPriceUsd: item.regularPriceUsd,
          isFeatured: item.isFeatured,
          isPopular: item.isPopular,
          isActive: true,
          images: {
            create: item.imageUrls.map((url, idx) => ({
              url,
              altKm: item.nameKm,
              altEn: item.nameEn,
              isPrimary: idx === 0,
              sortOrder: idx
            }))
          },
          specifications: {
            create: item.specs.map((s, idx) => ({
              specKeyKm: s.specKeyKm,
              specKeyEn: s.specKeyEn,
              specValueKm: s.specValueKm,
              specValueEn: s.specValueEn,
              sortOrder: idx
            }))
          },
          inventory: {
            create: {
              quantity: item.stockQuantity,
              lowStockThreshold: 2,
              movements: {
                create: {
                  movementType: 'INITIAL_STOCK',
                  quantityDelta: item.stockQuantity,
                  quantityAfter: item.stockQuantity,
                  reason: 'Imported from official @vongelectronic Telegram channel'
                }
              }
            }
          }
        }
      });
      createdCount += 1;
    }

    console.log(`Synced Telegram catalog: created ${createdCount} new products (total manifest: ${catalog.length}).`);
  }

  // 5. Optional Admin Bootstrap ONLY when explicit env credentials are provided
  const bootstrapEmail = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim();
  const bootstrapPassword = process.env.ADMIN_BOOTSTRAP_PASSWORD?.trim();
  const bootstrapName = process.env.ADMIN_BOOTSTRAP_NAME?.trim() || 'VONG Administrator';

  if (bootstrapEmail && bootstrapPassword) {
    if (bootstrapPassword.length < 8) {
      throw new Error('ADMIN_BOOTSTRAP_PASSWORD must be at least 8 characters');
    }

    const existingAdmin = await prisma.user.findUnique({ where: { email: bootstrapEmail } });
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash(bootstrapPassword, 12);
      const adminRole = await prisma.role.findUniqueOrThrow({
        where: { code: 'ADMINISTRATOR' }
      });

      const user = await prisma.user.create({
        data: {
          fullName: bootstrapName,
          phone: OFFICIAL_BUSINESS_DEFAULTS.phone,
          email: bootstrapEmail,
          passwordHash,
          userType: 'STAFF'
        }
      });

      await prisma.staff.create({
        data: {
          userId: user.id,
          title: 'Owner / Administrator'
        }
      });

      await prisma.userRole.create({
        data: {
          userId: user.id,
          roleId: adminRole.id
        }
      });

      console.log(`Bootstrapped initial Administrator account for ${bootstrapEmail}`);
    }
  } else {
    console.log('ADMIN_BOOTSTRAP_EMAIL/PASSWORD not set; skipping admin user bootstrap.');
  }

  console.log('Seed completed cleanly.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
