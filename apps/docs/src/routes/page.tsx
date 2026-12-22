import { use } from "react";
import { useFumadocsLoader } from "fumadocs-core/source/client";
import { buttonVariants } from "fumadocs-ui/components/ui/button";
import { DocsLayout } from "fumadocs-ui/layouts/docs";
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from "fumadocs-ui/layouts/docs/page";
import { Link } from "react-router";

import { mdxComponents } from "@/components/mdx-components";
import {
  collections,
  pageTree,
  resolvePage,
  sections,
  sources,
} from "@/lib/source";
import styles from "@/styles/docs.css?url";

import type { Route } from "./+types/page";

export const links: Route.LinksFunction = () => [
  { rel: "stylesheet", href: styles },
];

export async function loader({ url }: Route.LoaderArgs) {
  const resolved = resolvePage(url.pathname);
  if (!resolved)
    throw new Response("Not Found", { status: 404, statusText: "Not Found" });
  const { section, page } = resolved;
  const { title, description, full, links } = page.data;
  return {
    section,
    path: page.path,
    tree: await sources[section].serializePageTree(pageTree),
    title,
    description,
    full,
    links,
  };
}

export const meta: Route.MetaFunction = ({ loaderData: data }) => [
  { title: `${data.title} | Notion UI` },
  { name: "description", content: data.description },
];

export default function Page({ loaderData }: Route.ComponentProps) {
  const { section, path, tree, title, description, full, links } =
    useFumadocsLoader(loaderData);
  const page = collections[section].client().getPage(path);
  if (!page) throw new Error(`Missing MDX module: ${section}/${path}`);
  const { body: MDX, toc } = use(page.load());
  return (
    <DocsLayout
      tree={tree}
      nav={{ title: "Notion UI" }}
      githubUrl="https://github.com/steeeee0223/notion-kit"
      tabs={[...sections]}
    >
      <DocsPage
        toc={toc}
        full={full}
        className={full ? "max-w-none" : undefined}
      >
        <DocsTitle>{title}</DocsTitle>
        <DocsDescription>{description}</DocsDescription>
        {links && (
          <div className="flex flex-wrap gap-2">
            {links.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={buttonVariants({ variant: "secondary", size: "sm" })}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
        <DocsBody>
          <MDX components={mdxComponents} />
        </DocsBody>
      </DocsPage>
    </DocsLayout>
  );
}
