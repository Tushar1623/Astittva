import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";

const ContextualLeadContext = createContext({
  pageMeta: {},
  setPageMeta: () => {},
});

export function ContextualLeadProvider({ children }) {
  const { pathname } = useLocation();
  const [pageMeta, setPageMetaState] = useState({});

  useEffect(() => {
    setPageMetaState((prev) => (prev.pathname === pathname ? prev : { pathname }));
  }, [pathname]);

  const value = useMemo(
    () => ({
      pageMeta,
      setPageMeta: (next) =>
        setPageMetaState({
          ...(next || {}),
          pathname,
        }),
    }),
    [pageMeta, pathname]
  );

  return (
    <ContextualLeadContext.Provider value={value}>
      {children}
    </ContextualLeadContext.Provider>
  );
}

export function useContextualLead() {
  return useContext(ContextualLeadContext);
}

export function useSetPageLeadContext(meta) {
  const { setPageMeta } = useContextualLead();
  const serialized = JSON.stringify(meta || {});

  useEffect(() => {
    setPageMeta(JSON.parse(serialized));
    return () => setPageMeta({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialized]);
}
