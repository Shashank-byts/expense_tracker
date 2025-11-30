import { z } from "zod";

export const CreateExpenseSchema = z.object({
  title: z.string().min(2).max(100),
  amount: z.number().min(0),
  category: z.string().min(2).max(100),
});

export type CreateExpenseInput = z.infer<typeof CreateExpenseSchema>;
