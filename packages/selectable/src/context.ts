import { createContext, use, useSyncExternalStore } from "react";

import type { Store } from "./store";

export const Context = createContext<Store | null>(null);
export const ContainerContext = createContext<string | null>(null);
export const GroupContext = createContext<string | null>(null);
export const ItemContext = createContext<{
  key: string;
  id: string;
  disabled: boolean;
  data: unknown;
} | null>(null);
export function useStore() {
  const store = use(Context);
  if (!store) throw Error("Selectable components require Selectable.Root");
  return store;
}
export function useSnapshot<T>(read: (state: Store["state"]) => T) {
  const store = useStore();
  const get = () => read(store.state);
  return useSyncExternalStore(store.subscribe, get, get);
}
export function useItem() {
  const item = use(ItemContext);
  if (!item) throw Error("Expected a Selectable.Item");
  return item;
}
export function useSelectable() {
  const actions = useStore().actions;
  const selectedIds = useSnapshot((s) => s.selectedIds);
  const previewIds = useSnapshot((s) => s.previewIds);
  const interaction = useSnapshot<"idle" | "selecting" | "dragging">((s) =>
    s.drag ? "dragging" : s.container ? "selecting" : "idle",
  );
  return {
    state: { selectedIds, previewIds, interaction },
    actions,
    meta: { containerId: use(ContainerContext) },
  };
}
export function useItemState(id: string) {
  const selected = useSnapshot((s) => s.selectedIds.has(id));
  const selecting = useSnapshot((s) => s.previewIds.has(id));
  const dragging = useSnapshot(
    (s) => s.drag?.sources.some((source) => source.id === id) ?? false,
  );
  const dragSource = useSnapshot((s) => s.drag?.active.id === id);
  return { selected, selecting, dragging, dragSource };
}
export function useSelectableItem() {
  const { id, data, disabled } = useItem();
  const actions = useStore().actions;
  return {
    state: useItemState(id),
    actions: {
      select: () => actions.select(id),
      toggle: () => actions.toggle(id),
    },
    meta: { id, data, disabled },
  };
}
export function useSelectableDrag() {
  return useSnapshot((s) => s.drag);
}
export function useSelectableDrop() {
  return useSnapshot((s) => s.drop);
}
