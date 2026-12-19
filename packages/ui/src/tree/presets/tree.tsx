import { cn } from "@notion-kit/cn";
import { Icon } from "@notion-kit/icons";

import { Button, MenuItem } from "@/primitives";

import { Tree as TreePrimitive, type TreeNode } from "../core";
import type { TreeItemData } from "./utils";

interface TreeListProps<T extends TreeItemData> {
  nodeIds: string[];
  renderAction?: ({ node }: { node: TreeNode<T> }) => React.ReactNode;
  renderEmpty?: () => React.ReactNode;
}

function TreeList<T extends TreeItemData>({
  nodeIds,
  renderAction,
  renderEmpty,
}: TreeListProps<T>) {
  return (
    <TreePrimitive.List<T>
      nodeIds={nodeIds}
      renderItem={({ node, tree, state }) => {
        return (
          <MenuItem
            data-slot="tree-item"
            variant="sidebar"
            className="focus:shadow-notion"
            icon={
              <div className="group/icon">
                <TreePrimitive.ExpandIndicator
                  onToggle={() => tree.expand(node.id)}
                  render={
                    <Button
                      variant="ghost"
                      size="icon-2xs"
                      className={cn(
                        "relative",
                        node.icon && "hidden group-hover/icon:flex",
                      )}
                      aria-label={state.expanded ? "collapse" : "expand"}
                    >
                      <Icon.Chevron
                        side={state.expanded ? "down" : "right"}
                        className="size-3 rotate-0 transition-[rotate]"
                      />
                    </Button>
                  }
                />
                {node.icon && (
                  <div className="flex size-5 items-center justify-center group-hover/icon:hidden">
                    {node.icon}
                  </div>
                )}
              </div>
            }
            label={node.title}
            children={renderAction?.({ node }) ?? null}
          />
        );
      }}
      renderEmpty={renderEmpty}
    />
  );
}

export { TreeList };
