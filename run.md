# Init Node Setup
docker compose run --rm node-runner npm init -y

# Install your dependencies (this creates package-lock.json)
docker compose run --rm node-runner npm install dotenv

# Current Run Type With Cached Mods
# Fresh Start
docker compose run --rm node-runner bash -lc "npm ci --omit=dev && npm run start"

# Node Mods Already Cashed
docker compose run --rm node-runner bash -lc "npm run start"

# Bundle SSH config (writes to ${SSH_BUNDLE_ROOT:-./ssh_bundles})
docker compose run --rm node-runner bash -lc "npm run start /opt/resources/ssh_bundles/test_bundle <key_ref>"
docker compose run --rm node-runner bash -lc "npm run start bundle /opt/resources/ssh_bundles/data_acquisition mmb_google_deb"