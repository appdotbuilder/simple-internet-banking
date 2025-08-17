import { z } from 'zod';

// User schema
export const userSchema = z.object({
  id: z.number(),
  username: z.string(),
  email: z.string().email(),
  full_name: z.string(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type User = z.infer<typeof userSchema>;

// Account schema
export const accountSchema = z.object({
  id: z.number(),
  user_id: z.number(),
  account_number: z.string(),
  account_name: z.string(),
  balance: z.number(), // Stored as numeric in DB, handled as number in TS
  account_type: z.enum(['checking', 'savings', 'credit']),
  is_active: z.boolean(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Account = z.infer<typeof accountSchema>;

// Transaction schema
export const transactionSchema = z.object({
  id: z.number(),
  from_account_id: z.number().nullable(), // Nullable for deposits from external sources
  to_account_id: z.number().nullable(), // Nullable for withdrawals to external destinations
  amount: z.number().positive(),
  transaction_type: z.enum(['transfer', 'deposit', 'withdrawal']),
  description: z.string(),
  reference_number: z.string(),
  status: z.enum(['pending', 'completed', 'failed', 'cancelled']),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Transaction = z.infer<typeof transactionSchema>;

// Login input schema
export const loginInputSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required')
});

export type LoginInput = z.infer<typeof loginInputSchema>;

// Login response schema
export const loginResponseSchema = z.object({
  success: z.boolean(),
  user: userSchema.optional(),
  message: z.string().optional()
});

export type LoginResponse = z.infer<typeof loginResponseSchema>;

// Transfer funds input schema
export const transferFundsInputSchema = z.object({
  user_id: z.number(),
  from_account_id: z.number(),
  to_account_id: z.number(),
  amount: z.number().positive('Amount must be positive'),
  description: z.string().min(1, 'Description is required')
});

export type TransferFundsInput = z.infer<typeof transferFundsInputSchema>;

// Get accounts input schema
export const getAccountsInputSchema = z.object({
  user_id: z.number()
});

export type GetAccountsInput = z.infer<typeof getAccountsInputSchema>;

// Get transactions input schema
export const getTransactionsInputSchema = z.object({
  user_id: z.number(),
  account_id: z.number().optional(), // Optional to get all user transactions or specific account
  limit: z.number().int().positive().default(50),
  offset: z.number().int().nonnegative().default(0)
});

export type GetTransactionsInput = z.infer<typeof getTransactionsInputSchema>;

// Account with user info (for joins)
export const accountWithUserSchema = accountSchema.extend({
  user: userSchema
});

export type AccountWithUser = z.infer<typeof accountWithUserSchema>;

// Transaction with account info (for joins)
export const transactionWithAccountsSchema = transactionSchema.extend({
  from_account: accountSchema.nullable(),
  to_account: accountSchema.nullable()
});

export type TransactionWithAccounts = z.infer<typeof transactionWithAccountsSchema>;