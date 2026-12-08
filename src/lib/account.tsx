import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { currentUser, type User } from './auth';
import { getMyAccount, getMyStaffRole, type StaffRole } from './db';
import type { Account } from './types';

type State = { loading: boolean; user: User | null; account: Account | null; staffRole: StaffRole | null; error: string | null };
type Ctx = State & { reload: () => Promise<void>; setAccount: (a: Account) => void };

const SessionContext = createContext<Ctx>({
  loading: true, user: null, account: null, staffRole: null, error: null,
  reload: async () => {}, setAccount: () => {},
});

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ loading: true, user: null, account: null, staffRole: null, error: null });
  const reload = useCallback(async () => {
    try {
      const user = await currentUser();
      if (!user) return setState({ loading: false, user: null, account: null, staffRole: null, error: null });
      const [account, staffRole] = await Promise.all([getMyAccount(), getMyStaffRole(user)]);
      setState({ loading: false, user, account, staffRole, error: null });
    } catch (e) {
      setState((s) => ({ ...s, loading: false, error: (e as Error).message }));
    }
  }, []);
  useEffect(() => {
    void reload();
  }, [reload]);
  const setAccount = (account: Account) => setState((s) => ({ ...s, account }));
  return <SessionContext.Provider value={{ ...state, reload, setAccount }}>{children}</SessionContext.Provider>;
}

export const useSession = () => useContext(SessionContext);
// Atalho usado pelas telas do assinante (só aparecem com conta criada).
export const useAccount = () => {
  const s = useContext(SessionContext);
  return { account: s.account, setAccount: s.setAccount };
};
