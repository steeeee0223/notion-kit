import React, {
  createContext,
  use,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import type { BundledLanguage } from "shiki";
import { codeToHtml } from "shiki";

import { Store, useStore } from "@notion-kit/hooks";

import type { CodeBlockAnnotations, CodeLineVariant } from "./annotations";
import {
  lineAtOffset,
  lineVariants,
  markLines,
  moveAnnotations,
} from "./annotations";
import { createWrapTransformer, formatCode } from "./transformers";
import { createLineTransformer } from "./transformers/wrap";

/** Public state that can be controlled externally */
export interface CodeBlockValue {
  annotations?: CodeBlockAnnotations;
  lineNumbers?: boolean;
  /** The source code content */
  code: string;
  /** Programming language for syntax highlighting */
  lang: string;
  /** Color theme for syntax highlighting */
  theme?: string;
  /** Optional caption text (HTML supported) */
  caption?: string;
  /** Whether to wrap code */
  wrap?: boolean;
  /** Last edited timestamp in milliseconds */
  ts?: number;
}

interface CodeBlockState extends CodeBlockValue {
  ts: number;
  blockId: string;
  /** Highlighted HTML output */
  html: string;
  theme: string;
}

interface CodeBlockActions {
  setCaption: (caption?: string) => void;
  updateCode: (code: string) => void;
  setLang: (lang: string) => void;
  formatCode: () => Promise<void>;
}

class CodeBlockStore extends Store<CodeBlockState> implements CodeBlockActions {
  private cachedLines?: {
    code: string;
    annotations?: CodeBlockAnnotations;
    lines: ReadonlyMap<number, CodeLineVariant>;
  };

  get lines() {
    const { code, annotations } = this.getSnapshot();
    const cached = this.cachedLines;
    if (cached?.code === code && cached.annotations === annotations)
      return cached.lines;
    const lines = lineVariants(
      annotations,
      annotations ? lineAtOffset(code, code.length) : 0,
    );
    this.cachedLines = { code, annotations, lines };
    return lines;
  }

  private revision = 0;
  private onChange?: (value: CodeBlockValue) => void;

  constructor(
    initial: Partial<CodeBlockValue> & { blockId: string },
    onChange?: (value: CodeBlockValue) => void,
  ) {
    super({
      blockId: initial.blockId,
      code: initial.code ?? "",
      lang: initial.lang ?? "text",
      theme: initial.theme ?? "github-dark",
      caption: initial.caption,
      annotations: initial.annotations,
      lineNumbers: initial.lineNumbers ?? false,
      wrap: initial.wrap ?? false,
      html: "",
      ts: Date.now(),
    });
    this.onChange = onChange;
  }

  setOnChange = (onChange?: (value: CodeBlockValue) => void) => {
    this.onChange = onChange;
  };

  /** Notify external onChange handler */
  private notifyChange = () => {
    const { code, lang, theme, caption, wrap, annotations, lineNumbers, ts } =
      this.getSnapshot();
    this.onChange?.({
      code,
      lang,
      theme,
      caption,
      wrap,
      annotations,
      lineNumbers,
      ts,
    });
  };

  highlight = async () => {
    const revision = ++this.revision;
    const { code, lang, theme, wrap, lineNumbers } = this.getSnapshot();
    const lines = this.lines;
    const render = (language: string, color: string) =>
      codeToHtml(code, {
        lang: language as BundledLanguage,
        theme: color,
        transformers: [
          createWrapTransformer(wrap),
          createLineTransformer(lines, !!lineNumbers),
        ],
      });
    const html = await render(lang, theme)
      .catch(() => render("text", "github-dark"))
      .catch(
        () =>
          `<pre><code>${code.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")}<br /></code></pre>`,
      );
    if (revision === this.revision) this.setHtml(html);
  };

  updateCode = (code: string, caret?: number) => {
    this.setState((v) => ({
      ...v,
      code,
      annotations: moveAnnotations(v.code, code, v.annotations, caret),
      ts: Date.now(),
    }));
    this.notifyChange();
  };

  annotate = (start: number, end: number, variant?: CodeLineVariant) => {
    this.setState((v) => ({
      ...v,
      annotations: markLines(v.code, v.annotations, start, end, variant),
      ts: Date.now(),
    }));
    this.notifyChange();
  };

  clearAnnotations = () => {
    this.setState((v) => ({ ...v, annotations: undefined, ts: Date.now() }));
    this.notifyChange();
  };

  toggleLineNumbers = () => {
    this.setState((v) => ({ ...v, lineNumbers: !v.lineNumbers }));
    this.notifyChange();
  };

  setLang = (lang: string) => {
    this.setState((v) => ({ ...v, lang, ts: Date.now() }));
    this.notifyChange();
  };

  setHtml = (html: string) => {
    this.setState((v) => ({ ...v, html }));
  };

  setTheme = (theme: string) => {
    this.setState((v) => ({ ...v, theme, ts: Date.now() }));
    this.notifyChange();
  };

  toggleWrap = () => {
    const newWrap = !this.getSnapshot().wrap;
    this.setState((v) => ({ ...v, wrap: newWrap, ts: Date.now() }));
    this.notifyChange();
  };

  setCaption = (caption?: string) => {
    this.setState((v) => ({ ...v, caption, ts: Date.now() }));
    this.notifyChange();
  };

  enableCaption = () => {
    const { caption } = this.getSnapshot();
    if (caption === undefined) {
      this.setState((v) => ({ ...v, caption: "" }));
      this.notifyChange();
      // Use setTimeout to allow the caption textarea to render first
      setTimeout(() => {
        document.dispatchEvent(new CustomEvent("code-block:focus-caption"));
      }, 0);
    }
  };

  /** Format current code using Prettier */
  formatCode = async () => {
    const { code, lang } = this.getSnapshot();
    if (this.lines.size > 0) return;
    const formatted = await formatCode(code, lang);
    const current = this.getSnapshot();
    if (
      formatted !== code &&
      current.code === code &&
      current.lang === lang &&
      this.lines.size === 0
    ) {
      this.setState((v) => ({ ...v, code: formatted, ts: Date.now() }));
      this.notifyChange();
    }
  };

  /** Sync external controlled value to internal state */
  syncFromExternal = (value: Partial<CodeBlockValue>) => {
    const current = this.getSnapshot();
    const updates = {
      annotations: value.annotations,
      lineNumbers: value.lineNumbers ?? current.lineNumbers,
      wrap: value.wrap ?? current.wrap,
      code: value.code ?? current.code,
      lang: value.lang ?? current.lang,
      theme: value.theme ?? current.theme,
      caption: value.caption ?? current.caption,
    };
    if (
      Object.entries(updates).some(
        ([key, next]) => current[key as keyof typeof updates] !== next,
      )
    ) {
      this.setState((v) => ({ ...v, ...updates }));
    }
  };
}

const CodeBlockContext = createContext<{
  state: CodeBlockState;
  store: CodeBlockStore;
  lastEditedBy?: string;
  readonly?: boolean;
  annotatable?: boolean;
} | null>(null);

export function useCodeBlock() {
  const ctx = use(CodeBlockContext);
  if (!ctx) {
    throw new Error("useCodeBlock must be used within a CodeBlockProvider");
  }
  return ctx;
}

export interface CodeBlockProviderProps extends React.PropsWithChildren {
  /** Controlled value - when provided, component becomes controlled */
  value?: CodeBlockValue;
  /** Default value for uncontrolled mode */
  defaultValue?: Partial<CodeBlockValue>;
  lastEditedBy?: string;
  /** Callback when value changes (for controlled mode) */
  onChange?: (value: CodeBlockValue) => void;
  /** When true, prevents editing code, language, and caption */
  readonly?: boolean;
  annotatable?: boolean;
}

export function CodeBlockProvider({
  children,
  value,
  defaultValue = {},
  lastEditedBy,
  onChange,
  readonly,
  annotatable,
}: CodeBlockProviderProps) {
  const blockId = useId();
  const isControlled = value !== undefined;
  const [notifyChanges] = useState(isControlled);

  // Create store with initial state
  const [initialStore] = useState(
    () =>
      new CodeBlockStore(
        {
          ...(value ?? defaultValue),
          blockId,
          theme: value?.theme ?? defaultValue.theme,
          caption: value?.caption ?? defaultValue.caption,
        },
        notifyChanges ? onChange : undefined,
      ),
  );

  const { state, store } = useStore<CodeBlockState, CodeBlockStore>(
    initialStore,
  );

  useLayoutEffect(() => {
    store.setOnChange(notifyChanges ? onChange : undefined);
  }, [notifyChanges, onChange, store]);

  // Sync controlled value to store
  useEffect(() => {
    if (isControlled) {
      store.syncFromExternal(value);
    }
  }, [isControlled, value, store]);

  useEffect(() => {
    void store.highlight();
  }, [
    store,
    state.lang,
    state.theme,
    state.code,
    state.wrap,
    state.annotations,
    state.lineNumbers,
  ]);

  const ctx = useMemo(
    () => ({ state, store, lastEditedBy, readonly, annotatable }),
    [state, store, lastEditedBy, readonly, annotatable],
  );

  return <CodeBlockContext value={ctx}>{children}</CodeBlockContext>;
}
