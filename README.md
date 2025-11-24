# SSH Bundler

Small Node utility that builds an `ssh config` file from rows in the `config.acquisition` table. It lets you create a bundle of host aliases (from `system_id`) and their corresponding `mmb_ip` so teammates can SSH with a shared key without hand-writing host entries.

## How It Works
- Connects to Postgres using `pg-promise` and the connection details in `.env`.
- Selects `system_id` and `mmb_ip` where `mmb_ip` is present.
- Filters out rows missing either field, then renders one `Host` block per row:
  - `Host <system_id> <mmb_ip>`
  - `User avante`
  - `IdentityFile ~/.ssh/<key_ref>`
  - `IdentitiesOnly yes`
- Creates the bundle directory (mode `770`) and writes `config` inside it (mode `640`).
- Prints the number of hosts written; no file is created if there is no usable data.

## Prerequisites
- Docker + Docker Compose (recommended path).
- `.env` populated with DB creds and bundle paths (see `.env` for examples). `PG_SSLMODE=disable` is used for local Docker; use `require`/`verify-*` with `PG_SSL_PATH` for Azure.

## Running It
From the repo root:

```bash
# Install dependencies in the container (caches node_modules to the host path from .env)
docker compose run --rm node-runner npm i

# Bundle SSH config to a directory (mounted to /opt/resources/ssh_bundles in the container)
docker compose run --rm node-runner node index.js bundle /opt/resources/ssh_bundles/test_bundle my_key_ref
```

The second argument (`my_key_ref`) should match the private key filename under `~/.ssh` that clients will use.

### Example Output
`/opt/resources/ssh_bundles/test_bundle/config` will look like:

```sshconfig
Host system-123 10.0.0.5
    User avante
    IdentityFile ~/.ssh/my_key_ref
    IdentitiesOnly yes
```

### Running Directly on Host
If you prefer not to use Docker, ensure Node 18+ is installed and run:

```bash
npm install
node index.js bundle ./ssh_bundles/test_bundle my_key_ref
```

## Notes
- The bundle root inside the container is `/opt/resources/ssh_bundles`; on the host it maps to `SSH_BUNDLE_ROOT` from `.env` (default `./ssh_bundles`).
- The script only writes when at least one row has both `system_id` and `mmb_ip`.
- `APP_UID`/`APP_GID` in `.env` control ownership inside the container; keep them aligned with your host user so permissions stay sane.
