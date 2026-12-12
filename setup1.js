const fs = require('fs');
const path = require('path');

const files = {
  'package.json': `{
  "name": "arpal-marketplace",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build": "nest build",
    "start": "nest start",
    "start:dev": "nest start --watch",
    "start:prod": "node dist/src/main",
    "prisma:generate": "prisma generate",
    "prisma:push": "prisma db push",
    "prisma:migrate": "prisma migrate deploy",
    "seed": "ts-node --transpile-only prisma/seed.ts",
    "db:setup": "prisma generate && prisma db push && npm run seed"
  },
  "prisma": { "seed": "ts-node --transpile-only prisma/seed.ts" },
  "dependencies": {
    "@nestjs/common": "^10.4.4",
    "@nestjs/config": "^3.2.3",
    "@nestjs/core": "^10.4.4",
    "@nestjs/jwt": "^10.2.0",
    "@nestjs/passport": "^10.0.3",
    "@nestjs/platform-express": "^10.4.4",
    "@nestjs/swagger": "^7.4.2",
    "@prisma/client": "^5.20.0",
    "bcrypt": "^5.1.1",
    "class-transformer": "^0.5.1",
    "class-validator": "^0.14.1",
    "passport": "^0.7.0",
    "passport-jwt": "^4.0.1",
    "reflect-metadata": "^0.2.2",
    "rxjs": "^7.8.1",
    "swagger-ui-express": "^5.0.1"
  },
  "devDependencies": {
    "@nestjs/cli": "^10.4.5",
    "@types/bcrypt": "^5.0.2",
    "@types/express": "^4.17.21",
    "@types/node": "^20.16.10",
    "@types/passport-jwt": "^4.0.1",
    "prisma": "^5.20.0",
    "ts-node": "^10.9.2",
    "tsconfig-paths": "^4.2.0",
    "typescript": "^5.5.4"
  }
}`,
  'tsconfig.json': `{
  "compilerOptions": {
    "module": "commonjs",
    "declaration": false,
    "removeComments": true,
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "allowSyntheticDefaultImports": true,
    "esModuleInterop": true,
    "target": "ES2021",
    "sourceMap": true,
    "outDir": "./dist",
    "baseUrl": "./",
    "incremental": true,
    "skipLibCheck": true,
    "strictNullChecks": true,
    "noImplicitAny": false,
    "strictBindCallApply": false,
    "forceConsistentCasingInFileNames": false,
    "noFallthroughCasesInSwitch": false,
    "resolveJsonModule": true
  }
}`,
  'nest-cli.json': `{ "$schema": "https://json.schemastore.org/nest-cli", "collection": "@nestjs/schematics", "sourceRoot": "src" }`,
  '.env.example': `DATABASE_URL="postgresql://postgres:12344123qp@localhost:5432/arpal?schema=public"\nJWT_SECRET="arpal-super-secret-change-me"\nJWT_EXPIRES_IN="7d"\nPORT=3000`,
  'prisma/schema.prisma': `generator client {\n  provider = "prisma-client-js"\n}\n\ndatasource db {\n  provider = "postgresql"\n  url      = env("DATABASE_URL")\n}\n\nenum Role { CUSTOMER EXECUTOR ADMIN }\n\nenum OrderStatus {\n  PENDING\n  NEGOTIATION\n  CONFIRMED\n  IN_PROGRESS\n  COMPLETED\n  CANCELLED\n}\n\nenum TariffModel { PER_TRIP PER_HOUR PER_M3 PER_TRIP_PLUS_HOUR }\n\nenum PaymentStatus { UNPAID PENDING PAID }\n\nenum NegotiationStatus { PENDING ACCEPTED REJECTED COUNTERED }\n\nmodel User {\n  id            String   @id @default(uuid())\n  email         String   @unique\n  passwordHash  String   @map("password_hash")\n  fullName      String   @map("full_name")\n  role          Role     @default(CUSTOMER)\n  phone         String?\n  city          String?\n  companyName   String?  @map("company_name")\n  description   String?\n  verified      Boolean  @default(false)\n  createdAt     DateTime @default(now()) @map("created_at")\n\n  equipment         Equipment[]\n  services          Service[]\n  areas             ServiceArea[]\n  availability      Availability[]\n  ordersAsCustomer  Order[]       @relation("OrderCustomer")\n  ordersAsProvider  Order[]       @relation("OrderProvider")\n  negotiations      Negotiation[]\n  reviewsGiven      Review[]      @relation("ReviewCustomer")\n  reviewsReceived   Review[]      @relation("ReviewProvider")\n\n  @@map("users")\n}\n\nmodel Equipment {\n  id                String   @id @default(uuid())\n  providerId        String   @map("provider_id")\n  modelKey          String?  @map("model_key")\n  title             String\n  brand             String?\n  model             String?\n  maxDiameterMm     Int?     @map("max_diameter_mm")\n  maxDiameterHardMm Int?     @map("max_diameter_hard_mm")\n  driveType         String?  @map("drive_type")\n  capacityM3h       Float?   @map("capacity_m3h")\n  powerHp           Float?   @map("power_hp")\n  weightKg          Float?   @map("weight_kg")\n  options           String[] @default([])\n  description       String?\n  active            Boolean  @default(true)\n  createdAt         DateTime @default(now()) @map("created_at")\n\n  provider User      @relation(fields: [providerId], references: [id], onDelete: Cascade)\n  services Service[]\n  orders   Order[]\n\n  @@map("equipment")\n}\n\nmodel Service {\n  id             String      @id @default(uuid())\n  providerId     String      @map("provider_id")\n  equipmentId    String?     @map("equipment_id")\n  serviceName    String      @map("service_name")\n  priceFrom      Decimal     @map("price_from") @db.Decimal(12,2) @default(0)\n  pricingUnit    String      @map("pricing_unit") @default("за виїзд")\n  tariffModel    TariffModel @map("tariff_model") @default(PER_TRIP)\n  currency       String      @default("UAH")\n  minOrderAmount Decimal?    @map("min_order_amount") @db.Decimal(12,2)\n  createdAt      DateTime    @default(now()) @map("created_at")\n\n  provider  User       @relation(fields: [providerId], references: [id], onDelete: Cascade)\n  equipment Equipment? @relation(fields: [equipmentId], references: [id], onDelete: SetNull)\n\n  @@map("services")\n}\n\nmodel ServiceArea {\n  id         String  @id @default(uuid())\n  providerId String  @map("provider_id")\n  city       String\n  region     String?\n  radiusKm   Int     @default(20) @map("radius_km")\n  lat        Float?\n  lng        Float?\n\n  provider User @relation(fields: [providerId], references: [id], onDelete: Cascade)\n\n  @@map("service_areas")\n}\n\nmodel Availability {\n  id         String   @id @default(uuid())\n  providerId String   @map("provider_id")\n  date       DateTime @db.Date\n  isBlocked  Boolean  @default(true) @map("is_blocked")\n  note       String?\n  orderId    String?  @map("order_id")\n\n  provider User   @relation(fields: [providerId], references: [id], onDelete: Cascade)\n  order    Order? @relation(fields: [orderId], references: [id], onDelete: SetNull)\n\n  @@unique([providerId, date])\n  @@map("availability")\n}\n\nmodel Order {\n  id                String        @id @default(uuid())\n  customerId        String        @map("customer_id")\n  providerId        String?       @map("provider_id")\n  equipmentId       String?       @map("equipment_id")\n  customerName      String        @map("customer_name")\n  phone             String\n  city              String\n  serviceType       String        @map("service_type")\n  volumeM3          Float?        @map("volume_m3")\n  branchDiameterMm  Int?          @map("branch_diameter_mm")\n  durationHours     Float?        @map("duration_hours")\n  preferredDate     DateTime?     @map("preferred_date") @db.Date\n  details           String?\n  agreedPrice       Decimal?      @map("agreed_price") @db.Decimal(12,2)\n  paymentStatus     PaymentStatus @default(UNPAID) @map("payment_status")\n  status            OrderStatus   @default(PENDING)\n  createdAt         DateTime      @default(now()) @map("created_at")\n\n  customer     User           @relation("OrderCustomer", fields: [customerId], references: [id], onDelete: Cascade)\n  provider     User?          @relation("OrderProvider", fields: [providerId], references: [id], onDelete: SetNull)\n  equipment    Equipment?     @relation(fields: [equipmentId], references: [id], onDelete: SetNull)\n  negotiations Negotiation[]\n  review       Review?\n  availability Availability[]\n\n  @@map("orders")\n}\n\nmodel Negotiation {\n  id            String            @id @default(uuid())\n  orderId       String            @map("order_id")\n  providerId    String            @map("provider_id")\n  proposedBy    Role              @map("proposed_by")\n  proposedPrice Decimal           @map("proposed_price") @db.Decimal(12,2)\n  proposedDate  DateTime?         @map("proposed_date") @db.Date\n  message       String?\n  status        NegotiationStatus @default(PENDING)\n  createdAt     DateTime          @default(now()) @map("created_at")\n\n  order    Order @relation(fields: [orderId], references: [id], onDelete: Cascade)\n  provider User  @relation(fields: [providerId], references: [id], onDelete: Cascade)\n\n  @@map("negotiations")\n}\n\nmodel Review {\n  id         String   @id @default(uuid())\n  orderId    String   @unique @map("order_id")\n  customerId String   @map("customer_id")\n  providerId String   @map("provider_id")\n  rating     Int\n  comment    String?\n  createdAt  DateTime @default(now()) @map("created_at")\n\n  order    Order @relation(fields: [orderId], references: [id], onDelete: Cascade)\n  customer User  @relation("ReviewCustomer", fields: [customerId], references: [id], onDelete: Cascade)\n  provider User  @relation("ReviewProvider", fields: [providerId], references: [id], onDelete: Cascade)\n\n  @@map("reviews")\n}`
};

for (const [filePath, content] of Object.entries(files)) {
  const dir = path.dirname(filePath);
  if (dir !== '.') fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, content.trim(), 'utf8');
  console.log('✅ Створено:', filePath);
}
console.log('🎉 Частину 1 успішно створено!');