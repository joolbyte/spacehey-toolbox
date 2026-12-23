# Contributing to SpaceHey Toolbox

SpaceHey Toolbox is in the documentation stage. This guide defines the intended Git and GitHub workflow for a public, maintainable project. Development commands will be documented alongside the first working application scaffold.

## Git and GitHub workflow

- Use GitHub issues to track bugs, feature proposals, and compatibility observations. Include expected and observed behavior, reproduction steps, and the affected tool or browser when relevant. Use sample profile content to illustrate issues.
- Discuss substantial UI changes, storage or export format changes, scope changes, and catalog policy changes before opening a large implementation pull request. Record decisions that affect future work in the project documentation.
- Keep `main` releasable. Work in focused branches and open reviewable pull requests with a concise description, verification results, and screenshots for visible changes. Keep changes to one concern where practical.
- Make commits understandable on their own. Use descriptive messages, commit the dependency lockfile, and keep generated builds, local configuration, credentials, and user profile data out of Git.
- Put installation, development, checking, and static build commands in the README once they exist. Pin a supported Node version. Configure GitHub checks for TypeScript, linting, tests, and the production build when those checks are introduced.
- Tag releases and summarize user-visible changes, supported SpaceHey behavior, known limitations, and any changes to project backup compatibility.

## Review expectations

Keep profile compilation, preview rendering, storage, and editor UI responsibilities clear. Reuse the shared profile model and preview when extending either editor. New dependencies should serve a clear role and preserve browser-only deployment. Prefer regression coverage for behaviors that risk data loss or compatibility breakage, such as imports, migrations, switching editors, and export generation.

For interface changes, verify keyboard operation, focus, narrow-screen layout, and meaningful action feedback. For changes to preview rendering or input handling, review frame isolation and remote content behavior. For catalog changes, follow the maintainer review and permission requirements in the [asset curation guide](docs/asset-curation.md).

## Licensing and launch

SpaceHey Toolbox uses the [MIT License](LICENSE). Record separate terms and attribution for graphics and other third-party materials. [GitHub licensing guide](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository)
