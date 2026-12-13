// Keeps the code's layers apart. Checked by `pnpm lint:arch`.
//   src/app        wires everything together; may import anything public
//   src/modules/X  one business area, reached from outside only through its index.ts
//   src/shared     small things any module may use
// Inside a module: ui -> application -> infrastructure, and all of them may use domain.

/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'other-modules-through-index-only',
      severity: 'error',
      from: { path: '^src/modules/([^/]+)/' },
      to: {
        path: '^src/modules/([^/]+)/',
        pathNot: ['^src/modules/$1/', '^src/modules/[^/]+/index\\.ts$'],
      },
    },
    {
      name: 'outside-uses-module-index-only',
      severity: 'error',
      from: { path: '^src/', pathNot: '^src/modules/' },
      to: { path: '^src/modules/[^/]+/', pathNot: '^src/modules/[^/]+/index\\.ts$' },
    },
    {
      name: 'shared-knows-no-module-or-app',
      severity: 'error',
      from: { path: '^src/shared/' },
      to: { path: '^src/(modules|app)/' },
    },
    {
      name: 'modules-do-not-know-app',
      severity: 'error',
      from: { path: '^src/modules/' },
      to: { path: '^src/app/' },
    },
    {
      name: 'domain-is-pure',
      comment: 'Business rules: no React, no network, no other layer.',
      severity: 'error',
      from: { path: '^src/modules/[^/]+/domain/' },
      to: {
        path: [
          '^src/modules/[^/]+/(application|infrastructure|ui)/',
          '^src/shared/infrastructure/',
          '(^|/)node_modules/(react|react-dom|@tanstack)/',
        ],
      },
    },
    {
      name: 'ui-does-not-call-infrastructure',
      comment: 'Pages go through application/, never straight to the API.',
      severity: 'error',
      from: { path: '^src/modules/[^/]+/ui/' },
      to: { path: ['^src/modules/[^/]+/infrastructure/', '^src/shared/infrastructure/'] },
    },
    {
      name: 'api-calls-only-in-infrastructure',
      severity: 'error',
      from: { path: '^src/', pathNot: ['^src/shared/', '^src/modules/[^/]+/infrastructure/'] },
      to: { path: '^src/shared/infrastructure/' },
    },
    {
      name: 'application-does-not-know-ui',
      severity: 'error',
      from: { path: '^src/modules/[^/]+/(application|infrastructure)/' },
      to: { path: '^src/modules/[^/]+/ui/' },
    },
    {
      name: 'infrastructure-does-not-know-application',
      severity: 'error',
      from: { path: '^src/modules/[^/]+/infrastructure/' },
      to: { path: '^src/modules/[^/]+/application/' },
    },
    { name: 'no-circles', severity: 'error', from: {}, to: { circular: true } },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.app.json' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'default'],
      extensions: ['.ts', '.tsx', '.js'],
    },
  },
}
