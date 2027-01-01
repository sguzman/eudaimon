# Eudaimon

**[Open the live Eudaimon site](https://eudaimon.tranquiloatcake128.chatgpt.site/)**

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

## Website hosting

The live site is a published copy of the files in `docs/`. Changes to the repository require refreshing and republishing that copy. The catalog in `docs/catalog.json` remains the source of truth.

## Optional GitHub Pages hosting

In the repository settings, open **Pages** and select **Deploy from a branch**. Choose the `main` branch and the `/docs` folder, then save. GitHub will display the site URL after publishing. The site uses relative paths so it can run under a repository URL.

## Scope

The catalog describes opportunities to practice within games. It does not establish clinical benefit or improvement in everyday skills. Physical entries cover game input and coordination, not exercise or fitness. Keep personal health information and private session notes outside this public repository.
