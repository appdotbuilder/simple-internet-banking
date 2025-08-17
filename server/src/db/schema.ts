import { serial, text, pgTable, timestamp, numeric, integer, boolean, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enums
export const accountTypeEnum = pgEnum('account_type', ['checking', 'savings', 'credit']);
export const transactionTypeEnum = pgEnum('transaction_type', ['transfer', 'deposit', 'withdrawal']);
export const transactionStatusEnum = pgEnum('transaction_status', ['pending', 'completed', 'failed', 'cancelled']);

// Users table
export const usersTable = pgTable('users', {
  id: serial('id').primaryKey(),
  username: text('username').notNull().unique(),
  email: text('email').notNull().unique(),
  password_hash: text('password_hash').notNull(), // Not exposed in schema.ts for security
  full_name: text('full_name').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Accounts table
export const accountsTable = pgTable('accounts', {
  id: serial('id').primaryKey(),
  user_id: integer('user_id').notNull().references(() => usersTable.id),
  account_number: text('account_number').notNull().unique(),
  account_name: text('account_name').notNull(),
  balance: numeric('balance', { precision: 15, scale: 2 }).notNull().default('0.00'),
  account_type: accountTypeEnum('account_type').notNull(),
  is_active: boolean('is_active').notNull().default(true),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Transactions table
export const transactionsTable = pgTable('transactions', {
  id: serial('id').primaryKey(),
  from_account_id: integer('from_account_id').references(() => accountsTable.id), // Nullable for external deposits
  to_account_id: integer('to_account_id').references(() => accountsTable.id), // Nullable for external withdrawals
  amount: numeric('amount', { precision: 15, scale: 2 }).notNull(),
  transaction_type: transactionTypeEnum('transaction_type').notNull(),
  description: text('description').notNull(),
  reference_number: text('reference_number').notNull().unique(),
  status: transactionStatusEnum('status').notNull().default('pending'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Relations
export const usersRelations = relations(usersTable, ({ many }) => ({
  accounts: many(accountsTable)
}));

export const accountsRelations = relations(accountsTable, ({ one, many }) => ({
  user: one(usersTable, {
    fields: [accountsTable.user_id],
    references: [usersTable.id]
  }),
  outgoing_transactions: many(transactionsTable, {
    relationName: 'from_account'
  }),
  incoming_transactions: many(transactionsTable, {
    relationName: 'to_account'
  })
}));

export const transactionsRelations = relations(transactionsTable, ({ one }) => ({
  from_account: one(accountsTable, {
    fields: [transactionsTable.from_account_id],
    references: [accountsTable.id],
    relationName: 'from_account'
  }),
  to_account: one(accountsTable, {
    fields: [transactionsTable.to_account_id],
    references: [accountsTable.id],
    relationName: 'to_account'
  })
}));

// TypeScript types for the table schemas
export type User = typeof usersTable.$inferSelect;
export type NewUser = typeof usersTable.$inferInsert;

export type Account = typeof accountsTable.$inferSelect;
export type NewAccount = typeof accountsTable.$inferInsert;

export type Transaction = typeof transactionsTable.$inferSelect;
export type NewTransaction = typeof transactionsTable.$inferInsert;

// Export all tables and relations for proper query building
export const tables = {
  users: usersTable,
  accounts: accountsTable,
  transactions: transactionsTable
};