import { PrismaClient, Role, OrderStatus, TariffModel, PaymentStatus, NegotiationStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { ARPAL_MODELS, CITY_COORDS } from '../src/catalog/arpal-catalog';

const prisma = new PrismaClient();
const today = new Date();
const addDays = (d: number) => { const x = new Date(today); x.setDate(x.getDate() + d); x.setHours(0,0,0,0); return x; };

async function main() {
  console.log('Seeding ARPAL PoC database…');
  await prisma.review.deleteMany(); await prisma.negotiation.deleteMany(); await prisma.availability.deleteMany();
  await prisma.order.deleteMany(); await prisma.service.deleteMany(); await prisma.equipment.deleteMany();
  await prisma.serviceArea.deleteMany(); await prisma.user.deleteMany();

  const pass = await bcrypt.hash('Demo1234!', 10);
  const customer = await prisma.user.create({ data: { email: 'customer@arpal.demo', passwordHash: pass, fullName: 'Марія Коваленко', role: Role.CUSTOMER, phone: '+380671112233', city: 'Вінниця', verified: true } });

  const e1 = await prisma.user.create({ data: { email: 'executor@arpal.demo', passwordHash: pass, fullName: 'Олександр Петренко', role: Role.EXECUTOR, phone: '+380501234567', city: 'Вінниця', companyName: 'Petrenko Green Tech', verified: true, description: 'Професійне подрібнення гілля у Вінниці та області.' } });
  const e2 = await prisma.user.create({ data: { email: 'executor2@arpal.demo', passwordHash: pass, fullName: 'Сергій Мельник', role: Role.EXECUTOR, phone: '+380671234567', city: 'Жмеринка', companyName: 'Мельник Агро', verified: true, description: 'Мобільний виїзд по Жмеринському району.' } });
  const e3 = await prisma.user.create({ data: { email: 'executor3@arpal.demo', passwordHash: pass, fullName: 'Ірина Бондаренко', role: Role.EXECUTOR, phone: '+380931234567', city: 'Вінниця', companyName: 'Green Service', verified: true, description: 'Комплексне прибирання територій.' } });

  const model = (key: string) => ARPAL_MODELS.find(m => m.key === key)!;
  const eq1 = await prisma.equipment.create({ data: { providerId: e1.id, modelKey: 'PRO', title: model('PRO').title, brand: 'ARPAL', model: 'PRO', maxDiameterMm: 120, maxDiameterHardMm: 100, driveType: model('PRO').driveType, capacityM3h: 8, powerHp: 30, weightKg: 500, options: ['transporter'], description: 'Продуктивний подрібнювач ARPAL PRO.', active: true } });
  const eq2 = await prisma.equipment.create({ data: { providerId: e2.id, modelKey: 'CLASSIC', title: 'Garden Chipper 90', brand: 'ARPAL', model: 'CLASSIC', maxDiameterMm: 80, maxDiameterHardMm: 60, driveType: model('CLASSIC').driveType, capacityM3h: 4, powerHp: 14, weightKg: 190, description: 'Компактне рішення для садів.', active: true } });
  const eq3 = await prisma.equipment.create({ data: { providerId: e3.id, modelKey: 'MAX', title: 'Arpal Mobile XL', brand: 'ARPAL', model: 'MAX', maxDiameterMm: 155, maxDiameterHardMm: 140, driveType: model('MAX').driveType, capacityM3h: 13, powerHp: 55, weightKg: 1150, options: ['transporter'], description: 'Комплексна послуга.', active: true } });

  await prisma.service.createMany({ data: [
    { providerId: e1.id, equipmentId: eq1.id, serviceName: 'Подрібнення гілля', priceFrom: 1200, pricingUnit: 'за виїзд', tariffModel: TariffModel.PER_TRIP, minOrderAmount: 1200 },
    { providerId: e2.id, equipmentId: eq2.id, serviceName: 'Подрібнення гілля', priceFrom: 950, pricingUnit: 'за виїзд', tariffModel: TariffModel.PER_TRIP },
    { providerId: e3.id, equipmentId: eq3.id, serviceName: 'Комплексне прибирання', priceFrom: 1800, pricingUnit: 'за виїзд', tariffModel: TariffModel.PER_TRIP },
  ]});

  const areaFor = (u: any, city: string, radius: number) => { const c = CITY_COORDS[city.toLowerCase()]; return { providerId: u.id, city, region: c?.region, radiusKm: radius, lat: c?.lat, lng: c?.lng }; };
  await prisma.serviceArea.createMany({ data: [ areaFor(e1, 'Вінниця', 25), areaFor(e2, 'Жмеринка', 35), areaFor(e3, 'Вінниця', 50) ]});

  await prisma.order.create({ data: { customerId: customer.id, providerId: e1.id, equipmentId: eq1.id, customerName: customer.fullName, phone: customer.phone!, city: 'Вінниця', serviceType: 'Подрібнення гілля', volumeM3: 5, branchDiameterMm: 80, preferredDate: addDays(3), details: 'Ділянка 10 соток.', status: OrderStatus.NEGOTIATION } });
  await prisma.order.create({ data: { customerId: customer.id, customerName: customer.fullName, phone: customer.phone!, city: 'Вінниця', serviceType: 'Подрібнення гілля', volumeM3: 8, branchDiameterMm: 100, preferredDate: addDays(5), status: OrderStatus.PENDING } });

  console.log('✓ Seed complete. Demo password: Demo1234!');
}
main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());