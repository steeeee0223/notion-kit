import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { functionalUpdate } from "@tanstack/react-table";

import type {
  ResourceActionFactory,
  ResourceChangeFn,
  ResourceChangeHandler,
} from "@/table-contexts/actions";

function getResourceMode(isControlled: boolean) {
  return isControlled ? "controlled" : "uncontrolled";
}

function useOwnershipSwitchWarning(name: string, isControlled: boolean) {
  const initialMode = useRef(getResourceMode(isControlled));
  const mode = getResourceMode(isControlled);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" && initialMode.current !== mode) {
      console.warn(
        `[TableView] \`${name}\` changed from ${initialMode.current} to ${mode} during one mount. This is unsupported.`,
      );
      initialMode.current = mode;
    }
  }, [mode, name]);
}

export function useResourceState<TResource, TAction>({
  name,
  controlled,
  value,
  defaultValue,
  onChange,
  onProposalSettled,
}: {
  name: string;
  controlled: boolean;
  value: TResource;
  defaultValue: TResource;
  onChange: ResourceChangeHandler<TResource, TAction> | undefined;
  onProposalSettled?: (settlement: {
    authoritative: TResource;
    proposals: { next: TResource; action: TAction }[];
  }) => void;
}) {
  useOwnershipSwitchWarning(name, controlled);

  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const resource = controlled ? value : uncontrolledValue;
  const pendingResourceRef = useRef(resource);
  const pendingProposalsRef = useRef<{ next: TResource; action: TAction }[]>(
    [],
  );

  useLayoutEffect(() => {
    // A committed render is the controlled owner's acceptance/rejection
    // boundary. Same-render calls compose until this authoritative rebase.
    pendingResourceRef.current = resource;
    const proposals = pendingProposalsRef.current;
    if (proposals.length === 0) return;
    pendingProposalsRef.current = [];
    onProposalSettled?.({ authoritative: resource, proposals });
  });

  const setResource = useCallback<ResourceChangeFn<TResource, TAction>>(
    (updater, action) => {
      const previous = pendingResourceRef.current;
      const next = functionalUpdate(updater, previous);
      if (Object.is(previous, next)) return;
      pendingResourceRef.current = next;
      const resolvedAction =
        typeof action === "function"
          ? (action as ResourceActionFactory<TResource, TAction>)(
              previous,
              next,
            )
          : action;
      pendingProposalsRef.current.push({ next, action: resolvedAction });
      if (!controlled) {
        setUncontrolledValue(next);
      }
      onChange?.({
        next,
        action: resolvedAction,
      });
    },
    [controlled, onChange],
  );

  return [resource, setResource] as const;
}
