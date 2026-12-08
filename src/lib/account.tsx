import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { getOrCreateAccount } from './db';
import type { Account } from './types';

type Ctx = { account: Account | null; error: string | null; reload: () => Promise<void>; setAccount: (a: Account) => void };

const AccountContext = createContext<Ctx>({ account: null, error: null, reload: async () => {}, setAccount: () => {} });

export function AccountProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<Account | null>(null);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(async () => {
    try {
      setAccount(await getOrCreateAccount());
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);
  useEffect(() => {
    void reload();
  }, [reload]);
  return <AccountContext.Provider value={{ account, error, reload, setAccount }}>{children}</AccountContext.Provider>;
}

export const useAccount = () => useContext(AccountContext);
