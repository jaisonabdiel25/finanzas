import { requireUserId } from "@/lib/session";
import {
  getExpenseCategoriesWithCount,
  getIncomeCategoriesWithCount,
} from "@/lib/data";
import { formatCurrency, toNumber } from "@/lib/format";
import { PageHeader } from "@/components/dashboard/page-header";
import { IncomeCategoryDialog } from "@/components/categories/income-category-dialog";
import { ExpenseCategoryDialog } from "@/components/categories/expense-category-dialog";
import { DeleteButton } from "@/components/delete-button";
import {
  deleteExpenseCategory,
  deleteIncomeCategory,
} from "@/app/actions/categories";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function CategoriasPage() {
  const userId = await requireUserId();
  const [incomeCategories, expenseCategories] = await Promise.all([
    getIncomeCategoriesWithCount(userId),
    getExpenseCategoriesWithCount(userId),
  ]);

  return (
    <div>
      <PageHeader
        title="Categorías"
        description="Organiza tus ingresos y gastos. Las categorías de gastos pueden tener un presupuesto."
      />

      <Tabs defaultValue="ingresos">
        <TabsList>
          <TabsTrigger value="ingresos">Ingresos</TabsTrigger>
          <TabsTrigger value="gastos">Gastos</TabsTrigger>
        </TabsList>

        {/* Categorías de ingresos */}
        <TabsContent value="ingresos">
          <div className="mb-3 flex justify-end">
            <IncomeCategoryDialog />
          </div>
          <Card className="overflow-hidden p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead className="text-center">Ingresos</TableHead>
                  <TableHead className="w-24 text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {incomeCategories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="py-8 text-center text-muted-foreground">
                      No hay categorías de ingresos todavía.
                    </TableCell>
                  </TableRow>
                ) : (
                  incomeCategories.map((category) => (
                    <TableRow key={category.id}>
                      <TableCell className="font-medium">{category.name}</TableCell>
                      <TableCell className="text-center text-muted-foreground">
                        {category._count.incomes}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <IncomeCategoryDialog
                            category={{ id: category.id, name: category.name }}
                          />
                          <DeleteButton
                            id={category.id}
                            action={deleteIncomeCategory}
                            title="Eliminar categoría"
                            description={`¿Eliminar la categoría "${category.name}"? Solo es posible si no tiene ingresos asociados.`}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* Categorías de gastos */}
        <TabsContent value="gastos">
          <div className="mb-3 flex justify-end">
            <ExpenseCategoryDialog />
          </div>
          <Card className="overflow-hidden p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead className="text-right">Presupuesto</TableHead>
                  <TableHead className="text-center">Color</TableHead>
                  <TableHead className="text-center">Gastos</TableHead>
                  <TableHead className="w-24 text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expenseCategories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                      No hay categorías de gastos todavía.
                    </TableCell>
                  </TableRow>
                ) : (
                  expenseCategories.map((category) => (
                    <TableRow key={category.id}>
                      <TableCell className="font-medium">{category.name}</TableCell>
                      <TableCell className="text-right">
                        {category.budgetLimit != null
                          ? formatCurrency(category.budgetLimit)
                          : "—"}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-center">
                          <span
                            className="size-4 rounded-full border"
                            style={{ backgroundColor: category.color ?? "transparent" }}
                          />
                        </div>
                      </TableCell>
                      <TableCell className="text-center text-muted-foreground">
                        {category._count.expenses}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <ExpenseCategoryDialog
                            category={{
                              id: category.id,
                              name: category.name,
                              budgetLimit:
                                category.budgetLimit != null
                                  ? toNumber(category.budgetLimit)
                                  : null,
                              color: category.color,
                            }}
                          />
                          <DeleteButton
                            id={category.id}
                            action={deleteExpenseCategory}
                            title="Eliminar categoría"
                            description={`¿Eliminar la categoría "${category.name}"? Solo es posible si no tiene gastos asociados.`}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
