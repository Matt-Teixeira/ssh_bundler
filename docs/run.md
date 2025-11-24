# Clone
```bash
git clone git@github.com:Matt-Teixeira/ssh_bundler.git
```

# Init Node Setup

```bash
cd ~/apps/ssh_bundler

docker compose run --rm node-runner npm init -y
```

# Install your dependencies (this creates package-lock.json)
```bash
docker compose run --rm node-runner npm i
```

# Run With Cached node_modules
# Fresh Start - adds modules to cache
```bash
docker compose run --rm node-runner bash -lc "npm ci --omit=dev && npm run start"
```

# Node Mods Already Cashed
```bash
docker compose run --rm node-runner bash -lc "npm run start bundle /opt/resources/ssh_bundles/test_bundle mmb_google_deb"
```

# Bundle SSH config (writes to ${SSH_BUNDLE_ROOT:-./ssh_bundles})
docker compose run --rm node-runner bash -lc "npm run start bundle </opt/dresources/ssh_bundles/dir> <key_ref>"