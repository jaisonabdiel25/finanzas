import { prisma } from "@/lib/prisma";

export function getIncomeCategories(userId: string) {
  return prisma.incomeCategory.findMany({
    where: { userId },
    orderBy: { name: "asc" },
  });
}

export function getIncomeCategoriesWithCount(userId: string) {
  return prisma.incomeCategory.findMany({
    where: { userId },
    orderBy: { name: "asc" },
    include: { _count: { select: { incomes: true } } },
  });
}

export function getExpenseCategories(userId: string) {
  return prisma.expenseCategory.findMany({
    where: { userId },
    orderBy: { name: "asc" },
  });
}

export function getExpenseCategoriesWithCount(userId: string) {
  return prisma.expenseCategory.findMany({
    where: { userId },
    orderBy: { name: "asc" },
    include: { _count: { select: { expenses: true } } },
  });
}

export function getIncomes(userId: string) {
  return prisma.income.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { category: true, deductions: true },
  });
}

export function getIncome(userId: string, id: string) {
  return prisma.income.findFirst({
    where: { id, userId },
    include: { deductions: { orderBy: { createdAt: "asc" } } },
  });
}

export function getExpenses(userId: string) {
  return prisma.expense.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { category: true },
  });
}

export function getExpense(userId: string, id: string) {
  return prisma.expense.findFirst({ where: { id, userId } });
}
