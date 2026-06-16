import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";
import {
  DEFAULT_EXPENSE_CATEGORIES,
  DEFAULT_INCOME_CATEGORIES,
} from "../lib/constants";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const email = "demo@finanzasapp.com";
  const hashedPassword = await bcrypt.hash("demo1234", 10);

  const user = await prisma.user.upsert({
    where: { email },
    update: { name: "Usuario Demo" },
    create: { email, name: "Usuario Demo", hashedPassword },
  });
  const userId = user.id;

  // Asegura contraseña aunque el usuario ya existiera.
  await prisma.user.update({ where: { id: userId }, data: { hashedPassword } });

  // Limpieza para un seed idempotente.
  await prisma.transaction.deleteMany({ where: { userId } });
  await prisma.expense.deleteMany({ where: { userId } });
  await prisma.income.deleteMany({ where: { userId } });
  await prisma.expenseCategory.deleteMany({ where: { userId } });
  await prisma.incomeCategory.deleteMany({ where: { userId } });

  // Categorías predefinidas.
  await prisma.incomeCategory.createMany({
    data: DEFAULT_INCOME_CATEGORIES.map((name) => ({ userId, name })),
  });
  await prisma.expenseCategory.createMany({
    data: DEFAULT_EXPENSE_CATEGORIES.map((c) => ({
      userId,
      name: c.name,
      color: c.color,
    })),
  });

  const incomeCats = await prisma.incomeCategory.findMany({ where: { userId } });
  const expenseCats = await prisma.expenseCategory.findMany({ where: { userId } });
  const ic = (name: string) => incomeCats.find((c) => c.name === name)!.id;
  const ec = (name: string) => expenseCats.find((c) => c.name === name)!.id;

  // Presupuestos mensuales para algunas categorías.
  const budgets: Record<string, number> = {
    Vivienda: 1200,
    Alimentación: 600,
    Transporte: 200,
    Servicios: 250,
    Entretenimiento: 150,
  };
  for (const [name, budgetLimit] of Object.entries(budgets)) {
    await prisma.expenseCategory.update({
      where: { id: ec(name) },
      data: { budgetLimit },
    });
  }

  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();

  // Salario con deducciones de ley (fijas, porcentaje y variable estimada).
  await prisma.income.create({
    data: {
      userId,
      categoryId: ic("Salario fijo"),
      name: "Salario mensual",
      amount: 2500,
      frequency: "MONTHLY",
      isRecurring: true,
      receivedAt: new Date(y, m, 1),
      deductions: {
        create: [
          { name: "Seguro Social", type: "PERCENT", value: 9.75 },
          { name: "Seguro Educativo", type: "PERCENT", value: 1.25 },
          { name: "ISR", type: "VARIABLE", value: 180 },
        ],
      },
    },
  });

  // 2 ingresos de ejemplo adicionales.
  await prisma.income.createMany({
    data: [
      {
        userId,
        categoryId: ic("Décimo tercer mes"),
        name: "Décimo tercer mes",
        amount: 2500,
        frequency: "ANNUAL",
        isRecurring: true,
        receivedAt: new Date(y, 11, 15),
      },
      {
        userId,
        categoryId: ic("Bono"),
        name: "Bono semestral",
        amount: 800,
        frequency: "ANNUAL",
        isRecurring: true,
        receivedAt: new Date(y, 5, 30),
      },
    ],
  });

  // 6 gastos de ejemplo.
  await prisma.expense.createMany({
    data: [
      {
        userId,
        categoryId: ec("Vivienda"),
        name: "Alquiler",
        amount: 1200,
        type: "RECURRING",
        frequency: "MONTHLY",
        paymentDay: 1,
        isPaid: true,
      },
      {
        userId,
        categoryId: ec("Alimentación"),
        name: "Supermercado",
        amount: 120,
        type: "RECURRING",
        frequency: "WEEKLY",
        paymentDay: 6,
        isPaid: false,
      },
      {
        userId,
        categoryId: ec("Servicios"),
        name: "Luz",
        amount: 80,
        type: "RECURRING",
        frequency: "MONTHLY",
        paymentDay: 10,
        isPaid: false,
      },
      {
        userId,
        categoryId: ec("Servicios"),
        name: "Internet",
        amount: 45,
        type: "RECURRING",
        frequency: "MONTHLY",
        paymentDay: 12,
        isPaid: true,
      },
      {
        userId,
        categoryId: ec("Entretenimiento"),
        name: "Gimnasio",
        amount: 40,
        type: "RECURRING",
        frequency: "MONTHLY",
        paymentDay: 5,
        isPaid: true,
      },
      {
        userId,
        categoryId: ec("Transporte"),
        name: "Transporte",
        amount: 60,
        type: "RECURRING",
        frequency: "MONTHLY",
        paymentDay: 3,
        isPaid: false,
      },
    ],
  });

  // 10 transacciones del mes actual.
  const day = (d: number) => new Date(y, m, Math.min(d, 28));
  await prisma.transaction.createMany({
    data: [
      { userId, type: "INCOME", categoryId: ic("Salario fijo"), name: "Pago de salario", amount: 2500, date: day(1) },
      { userId, type: "INCOME", categoryId: ic("Freelance"), name: "Proyecto freelance", amount: 350, date: day(18) },
      { userId, type: "EXPENSE", categoryId: ec("Vivienda"), name: "Pago alquiler", amount: 1200, date: day(1) },
      { userId, type: "EXPENSE", categoryId: ec("Alimentación"), name: "Compra supermercado", amount: 118.45, date: day(4) },
      { userId, type: "EXPENSE", categoryId: ec("Alimentación"), name: "Compra supermercado", amount: 96.2, date: day(11) },
      { userId, type: "EXPENSE", categoryId: ec("Transporte"), name: "Gasolina", amount: 55, date: day(6) },
      { userId, type: "EXPENSE", categoryId: ec("Servicios"), name: "Pago internet", amount: 45, date: day(12) },
      { userId, type: "EXPENSE", categoryId: ec("Salud"), name: "Farmacia", amount: 32.9, date: day(9) },
      { userId, type: "EXPENSE", categoryId: ec("Entretenimiento"), name: "Cine", amount: 24, date: day(15) },
      { userId, type: "EXPENSE", categoryId: ec("Entretenimiento"), name: "Mensualidad gimnasio", amount: 40, date: day(5) },
    ],
  });

  console.log(`✅ Seed completado. Usuario demo: ${email} / demo1234`);
}

main()
  .catch((error) => {
    console.error("❌ Error en el seed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
