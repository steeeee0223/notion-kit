import { useEffect, useState } from "react";

import { useInputField } from "@notion-kit/hooks";
import { Icon } from "@notion-kit/icons";
import { IconBlock, type IconData } from "@notion-kit/ui/icon-block";
import { IconMenu } from "@notion-kit/ui/icon-menu";
import { Button, Input, TooltipPreset } from "@notion-kit/ui/primitives";

import { useTableViewCtx } from "@/table-contexts";

import { DefaultIcon } from "./default-icon";

interface MetaValue {
  name: string;
  icon?: IconData | null;
  description?: string;
}

interface MetaFieldsProps {
  /** Names the edited object in labels, e.g. "property" or "view". */
  kind: string;
  value: MetaValue;
  defaultIcon: React.ReactNode;
  nameLabel?: string;
  validateName?: (name: string) => boolean;
  onUpdate: (patch: Partial<MetaValue>) => void;
}

/**
 * @summary The icon, name, and description fields of a property or view
 */
export function MetaFields({
  kind,
  value,
  defaultIcon,
  nameLabel,
  validateName,
  onUpdate,
}: MetaFieldsProps) {
  const [showDesc, setShowDesc] = useState(false);
  const toggleDesc = () => setShowDesc((prev) => !prev);

  const nameField = useInputField({
    id: "name",
    initialValue: value.name,
    validate: validateName,
    onUpdate: (name) => onUpdate({ name }),
  });
  const descField = useInputField({
    id: "description",
    initialValue: value.description ?? "",
    onUpdate: (description) => onUpdate({ description }),
  });
  /** Icon */
  const uploadIcon = (file: File) => {
    // TODO impl. this
    onUpdate({ icon: { type: "url", src: URL.createObjectURL(file) } });
  };

  useEffect(() => {
    if (showDesc) descField.ref.current?.focus();
  }, [descField.ref, showDesc]);

  return (
    <>
      <div className="flex flex-col gap-px pt-3 pb-1">
        <div className="flex min-h-7 w-full items-center select-none">
          <div className="mr-auto ml-3 min-w-0 shrink-0">
            <IconMenu
              className="box-border size-7 animate-bg-in rounded-md border border-borPriTra"
              onSelect={(icon) => onUpdate({ icon })}
              onRemove={() => onUpdate({ icon: null })}
              onUpload={uploadIcon}
            >
              {value.icon ? (
                <IconBlock icon={value.icon} className="size-3.5 p-0" />
              ) : (
                defaultIcon
              )}
            </IconMenu>
          </div>
          <div className="mr-3 ml-1.5 min-w-0 flex-auto">
            <div className="flex">
              <Input
                {...nameField.props}
                aria-label={nameLabel}
                endIcon={
                  <TooltipPreset
                    side="top"
                    description={`Add ${kind} description`}
                    className="z-999"
                  >
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      tabIndex={0}
                      className="ml-1 grow-0"
                      aria-label={`Add ${kind} description`}
                      onClick={toggleDesc}
                    >
                      <Icon.InfoFilled className="fill-icoTer hover:fill-icoSec" />
                    </Button>
                  </TooltipPreset>
                }
              />
            </div>
          </div>
        </div>
        {nameField.error && (
          <div className="mx-4 pt-2 text-sm text-redTexAccPri">
            A {kind} named {nameField.props.value} already exists in this
            database.
          </div>
        )}
      </div>
      {showDesc && (
        <div className="flex min-h-7 w-full min-w-0 flex-auto items-center px-3 py-1 leading-tight select-none">
          <Input
            className="text-[13px]/[20px]"
            placeholder="Add a description..."
            {...descField.props}
          />
        </div>
      )}
    </>
  );
}

interface PropMetaProps {
  propId: string;
  type: string;
}

export function PropMeta({ propId, type }: PropMetaProps) {
  const { table } = useTableViewCtx();
  const info = table.getColumnInfo(propId);

  return (
    <MetaFields
      kind="property"
      value={info}
      defaultIcon={<DefaultIcon type={type} />}
      validateName={table.checkIsUniqueColumnName}
      onUpdate={(patch) => table.setColumnInfo(propId, patch)}
    />
  );
}
