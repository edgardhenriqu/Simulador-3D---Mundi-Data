# MundiData 3D on Replit

## Run

Use the **Run** button / **Start application** workflow:

```sh
node server.cjs --web
```

The existing Node.js server serves `app/` on `0.0.0.0:5000`. No package
installation, database, API keys, or external services are required: Three.js
is already included in `app/vendor/`.

Web mode accepts Replit's proxied host, allows the preview iframe, does not
launch Microsoft Edge, and stays running when no browser is open. The original
Windows mode (`node server.cjs`, port 18743) keeps its local-only restrictions,
Edge launcher, and three-minute idle shutdown.

## Publishing

The Autoscale publish command is `node server.cjs --web`, with no build step.
The C# source is only for the Windows launcher; `dotnet run` is not a web-server
command for this repository. Changes to publishing settings take effect on the
next publish, not on an existing deployment.

## Project structure

- `app/index.html`, `app/css/`, `app/js/`: existing viewer.
- `app/edicao/`: editable floor and document configuration.
- `app/dados/`: base model.
- `server.cjs`: static files, health endpoint, and heartbeat endpoint.
- `LEIA-ME.txt` and `docs/GUIA-DE-EDICAO.txt`: original usage/editing guides.

Keep the imported structure and stack. Saved views and preferences are stored
in each browser; the Windows profile is not transferred automatically.

## Verification and missing files

The server, health endpoint, and HTML's referenced scripts/styles/images were
checked through Replit. The automated screenshot browser could not create a
WebGL context, so the rendered 3D scene was not verified. The viewer requires a
WebGL-capable browser with graphics acceleration.

`app/MundiData-arquivos/` is intentionally excluded from Git as confidential.
Its PDFs and document previews are absent from this import; library links
cannot work until authorized copies are supplied. The model's embedded floor
images are included. Do not publish or upload confidential documents without
the owner's approval: this server serves files without authentication.
