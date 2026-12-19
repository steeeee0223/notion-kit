import { cn } from "@notion-kit/cn";
import { Trans, TransProps } from "@notion-kit/i18n";
import { Icon } from "@notion-kit/icons";
import {
  AvatarFallback,
  AvatarImage,
  Avatar as AvatarRoot,
  Button,
  TextLink,
} from "@notion-kit/ui/primitives";

import { SettingsPlan } from "../../core";

const hintIcons = {
  help: Icon.QuestionMarkCircled,
  external: Icon.ArrowDiagonalUpRight,
};

interface HintButtonProps {
  className?: string;
  icon: keyof typeof hintIcons;
  label: string;
  href?: string;
  onClick?: () => void;
}

export function HintButton({
  icon,
  label,
  href,
  className,
  onClick,
}: HintButtonProps) {
  const IconComponent = hintIcons[icon];
  const click = () => {
    if (!href) return onClick?.();
    window.open(href);
  };
  return (
    <Button
      type="button"
      variant="ghost"
      size="xs"
      tabIndex={-1}
      className={cn("-ml-1.5", className)}
      onClick={click}
    >
      <IconComponent className="fill-current" />
      {label}
    </Button>
  );
}

interface ContentProps extends React.PropsWithChildren {
  title?: string;
  description?: React.ReactNode;
  plan?: string;
  hint?: string;
  href?: string;
}

export function Content({
  children,
  title,
  description,
  plan,
  hint,
  href,
}: ContentProps) {
  return (
    <div>
      {title && (
        <div className="mb-2 flex w-auto items-center text-sm font-normal">
          {title}
          {!!plan && <SettingsPlan plan={plan} />}
        </div>
      )}
      <div className="flex items-center">{children}</div>
      {description && <p className="mt-2 text-xs text-texSec">{description}</p>}
      {hint && (
        <div className="mt-3">
          <HintButton icon="help" label={hint} href={href} />
        </div>
      )}
    </div>
  );
}

interface TextLinksProps extends Pick<TransProps, "i18nKey" | "values"> {
  children?: React.ReactNode;
  target?: React.ComponentProps<"a">["target"];
  onClick?: () => void;
  hrefs?: string | string[];
}

export function TextLinks({
  i18nKey,
  values,
  children = "-",
  hrefs,
  target,
  onClick,
}: TextLinksProps) {
  const urls = Array.isArray(hrefs) ? hrefs : [hrefs];
  const links = urls.map((url, i) => {
    if (url)
      return (
        <TextLink
          key={i}
          render={({ children: label, ...linkProps }) => (
            <a
              {...linkProps}
              href={url}
              target={target}
              rel="noopener noreferrer"
            >
              {label}
            </a>
          )}
        >
          {children}
        </TextLink>
      );
    if (onClick)
      return (
        <TextLink key={i} onClick={onClick}>
          {children}
        </TextLink>
      );
    return <span key={i}>{children}</span>;
  });

  return <Trans i18nKey={i18nKey} values={values} components={links} />;
}

export function NotImplemented() {
  return (
    <div className="inline-flex w-full items-center rounded-sm bg-bacSecTra p-4 text-sm font-medium">
      <Icon.Gear className="mr-2 size-5 fill-icoTer" />
      Under construction
    </div>
  );
}

interface AvatarProps {
  className?: string;
  src?: string;
  fallback: string;
}

export function Avatar({ className, src, fallback }: AvatarProps) {
  return (
    <AvatarRoot className={cn("size-5", className)}>
      <AvatarImage src={src} alt="" />
      <AvatarFallback className="uppercase">
        {fallback.at(0) ?? ""}
      </AvatarFallback>
    </AvatarRoot>
  );
}
