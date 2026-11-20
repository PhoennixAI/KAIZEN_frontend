This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Local development with Doppler

The Doppler project for this app is `kaizen_ai`; the shared development config is `develop`. The committed [doppler.yaml](./doppler.yaml) helps select these values when a developer runs `doppler setup`. It does not contain secrets and does not authenticate the CLI by itself.

### Local machines

Install the [Doppler CLI](https://docs.doppler.com/docs/install-cli), then authenticate and configure the repo once:

```sh
cd path/to/KAIZEN_frontend
doppler login
doppler setup
npm ci
npm run dev:local
```

`doppler login` uses the developer's Doppler account; `doppler setup` saves the project's selected config in the local CLI profile. `doppler.yaml` preselects `kaizen_ai` / `develop` during setup. The `:local` scripts run the app with secrets injected and do not write an `.env` file. Do not set `DOPPLER_TOKEN` on a developer's machine unless deliberately using a service token: an existing service token takes precedence over the developer's setup.

### GitHub Codespaces

The [.devcontainer/devcontainer.json](./.devcontainer/devcontainer.json) installs the Doppler CLI and dependencies when the Codespace is created. Add a Codespaces secret named `DOPPLER_TOKEN` containing a Doppler **service token** scoped to `kaizen_ai` / `develop`, and grant the secret access to this repository. The dev container forwards it as `DOPPLER_TOKEN`; no `doppler login` or `doppler setup` is needed in Codespaces. Run `npm run dev:local`.

If you added or changed the Codespaces secret after this Codespace was started, stop and restart the Codespace so the secret is made available. If you add or change the devcontainer configuration, rebuild the container so `postCreateCommand` runs. The service token is limited to its one Doppler config, so it cannot be used to switch this Codespace to staging or production. See Doppler's [service-token guidance](https://docs.doppler.com/docs/service-tokens).

### Variables for this frontend

Populate these in each Doppler config with the values for that environment:

- `NEXT_PRIVATE_API_URL` — backend API base URL.
- `NEXT_PUBLIC_LIVEKIT_URL` — LiveKit WebSocket URL used by the browser.
- `NEXT_PUBLIC_GOOGLE_API_KEY` — Google API key used by the Drive picker.
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID` — Google OAuth client ID used by the Drive picker.

`NEXT_PUBLIC_` values are shipped to the browser and must not be secrets; restrict the Google API key by API and allowed origins. `GOOGLE_OAUTH_SECRET` and LiveKit API credentials are not used by this frontend and belong only in the backend's Doppler config if the backend requires them.

### Vercel

Keep the plain `dev`, `build`, and `start` scripts for Vercel. Configure Doppler's Vercel integration to sync the `develop`, `staging`, and `production` configs to the corresponding Vercel Development, Preview, and Production environments. Vercel injects those variables into its build/runtime; do not wrap Vercel scripts in `doppler run` or give Vercel the Codespaces `DOPPLER_TOKEN`. `NEXT_PUBLIC_` values must be present at build time. See Doppler's [integrations documentation](https://docs.doppler.com/docs/integrations).

The npm scripts in this repo are:

- `npm run dev`, `npm run build`, `npm start` — plain Next.js commands for Vercel/platform-provided variables.
- `npm run dev:local`, `npm run build:local`, `npm run start:local` — use Doppler's selected config for local development.

For local staging/production troubleshooting on a developer machine, select a config explicitly, for example `doppler run --project kaizen_ai --config staging -- npm run dev`. A service token always selects its own config and takes precedence over flags, so the Codespaces development token cannot be used to access other configs. See Doppler's [config selection precedence](https://docs.doppler.com/docs/secrets-setup-guide).

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
