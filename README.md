# Eudaimon

A personal development catalog for intentional play. Eudaimon connects development needs to games, explains each connection, and maintains a flexible game queue.

## Explore

- [Complete catalog](docs/catalog.md) lists needs, games, links and the queue.
- [Project guide](docs/guide.md) explains the method, limitations and editing workflow.
- [Catalog data](docs/catalog.json) is the source of truth.
- The static website in [docs](docs/) offers searchable views of needs, games and the queue.

## Run the website locally

Install Node.js 20 or newer, then run the following from the repository root.

```sh
node tools/serve.mjs
```

Open http://127.0.0.1:8080. Set the PORT environment variable to use another port.

## Edit and verify

Edit `docs/catalog.json`, then regenerate the readable catalog and run the checks.

```sh
node tools/catalog.mjs --write
node tools/catalog.mjs --check
node --test
```

The website reads the JSON directly. Commit the JSON and regenerated Markdown together.

## GitHub Pages hosting

The intended site URL is https://sguzman.github.io/eudaimon/ once publishing is enabled.

In the [repository Pages settings](https://github.com/sguzman/eudaimon/settings/pages), open **Pages** and select **Deploy from a branch**. Choose the `main` branch and the `/docs` folder, then save. GitHub will display the site URL after publishing. The site uses relative paths so it can run under a repository URL.

## Scope

The catalog describes opportunities to practice within games. It does not establish clinical benefit or improvement in everyday skills. Physical entries cover game input and coordination, not exercise or fitness. Keep personal health information and private session notes outside this public repository.

## Game artwork

Game cards use small local WebP thumbnails in `docs/covers/`. Each game’s `cover` entry records its image path, source and credit. The game detail page links to that credit. Where a store cover is unavailable, the catalog uses a publisher logo or key art. Keep artwork rights with their respective owners and review permissions before reuse outside this catalog.

## Theme

The website defaults to the system color preference. The header’s Theme selector can switch to Day or Night, and the choice is stored in the browser when storage is available.
