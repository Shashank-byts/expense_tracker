"use client";

import {
  createContext,
  useContext,
  ReactNode,
  Dispatch,
  SetStateAction,
} from "react";
import { useState } from "./useState";

type ProviderProps = {
  children: ReactNode;
  readOnly?: boolean;
};

/**
 * This hook creates a store with a given initial state.
 *
 * @param initialState - The initial state of the store.
 * @returns An object with the state and dispatch functions.
 */
export function createStore<T>(initialState: T) {
  const StateContext = createContext<T | undefined>(undefined);
  const UpdateContext = createContext<Dispatch<SetStateAction<T>> | undefined>(
    undefined,
  );

  const Provider = ({ children, readOnly = false }: ProviderProps) => {
    const state = useState<T>(initialState);

    return (
      <StateContext.Provider value={state.value}>
        <UpdateContext.Provider value={readOnly ? undefined : state.setValue}>
          {children}
        </UpdateContext.Provider>
      </StateContext.Provider>
    );
  };

  const useStore = (): {
    state: T | undefined;
    dispatch: Dispatch<SetStateAction<T>> | undefined;
  } => {
    const state = useContext(StateContext);
    const dispatch = useContext(UpdateContext);

    if (state === undefined) {
      throw new Error("useStore must be used within its Provider");
    }

    return { state, dispatch };
  };

  return {
    Provider,
    useStore,
  };
}
