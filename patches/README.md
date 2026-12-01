The `@testing-library/jest-dom` patch adapts its Vitest declarations to the
`Matchers<R, T>` interface introduced in Vitest 5. It preserves the existing DOM
assertions, including regular expressions, without changing runtime behavior.

Remove the patch when jest-dom supports Vitest 5's matcher declarations upstream.
See the [Vitest migration guide](https://vitest.dev/guide/migration/#assertion-types-expose-return-and-received-types).

The `@fumadocs/story` patch replaces two relative imports into the package's own
`dist/node_modules/.pnpm/` tree with the package names `react-error-boundary` and
`@ungap/structured-clone/json`, and removes that tree. Node stops its
`package.json` lookup at a `node_modules` directory, so `"type": "module"` does not
apply to files in the tree. On Vercel, this made `with-control.js` fail with
`does not provide an export named 'ErrorBoundary'` and the docs app returned 500.
`packageExtensions` in `pnpm-workspace.yaml` installs both packages as dependencies
of `@fumadocs/story`.

Remove the patch and the `packageExtensions` entry when `@fumadocs/story` stops
publishing `dist/node_modules/`. See fuma-nama/fumadocs#3913 for the same
packaging in `@fumadocs/base-ui`.
