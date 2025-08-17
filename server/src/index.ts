import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';

// Import schemas
import { 
  loginInputSchema,
  getAccountsInputSchema,
  getTransactionsInputSchema,
  transferFundsInputSchema
} from './schema';

// Import handlers
import { login } from './handlers/login';
import { getAccounts } from './handlers/get_accounts';
import { getTransactions } from './handlers/get_transactions';
import { transferFunds } from './handlers/transfer_funds';

const t = initTRPC.create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const router = t.router;

const appRouter = router({
  // Health check endpoint
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),

  // User authentication
  login: publicProcedure
    .input(loginInputSchema)
    .mutation(({ input }) => login(input)),

  // Get user's accounts
  getAccounts: publicProcedure
    .input(getAccountsInputSchema)
    .query(({ input }) => getAccounts(input)),

  // Get transaction history
  getTransactions: publicProcedure
    .input(getTransactionsInputSchema)
    .query(({ input }) => getTransactions(input)),

  // Transfer funds between accounts
  transferFunds: publicProcedure
    .input(transferFundsInputSchema)
    .mutation(({ input }) => transferFunds(input)),
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req, res, next) => {
      cors()(req, res, next);
    },
    router: appRouter,
    createContext() {
      return {};
    },
  });
  server.listen(port);
  console.log(`Banking API TRPC server listening at port: ${port}`);
}

start();