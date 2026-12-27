{
  description = "j12zdotcom - Site personnel de Jérémie Alcaraz (Astro)";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-24.05";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs = { self, nixpkgs, flake-utils, ... }:
    let
      systems = [ "x86_64-linux" "aarch64-linux" "x86_64-darwin" "aarch64-darwin" ];
    in
    flake-utils.lib.eachSystem systems (system:
      let
        pkgs = import nixpkgs {
          inherit system;
          config.allowUnfree = true;  # Allow unfree packages (SurrealDB uses BSL 1.1)
        };

        # Toolchain
        nodejs = pkgs.nodejs_22;

        buildInputs = with pkgs; [
          nodejs
          pnpm_9
          vips          # libvips pour sharp
        ];

        lib = pkgs.lib;

        workspaceClosures = builtins.fromJSON (
          builtins.readFile ./scripts/pnpm-workspace-closures.json
        );

        contentRendererClosure = builtins.fromJSON (
          builtins.readFile ./scripts/content-renderer-closure.json
        );

        workspacePackages = workspaces:
          map (workspace: lib.removePrefix "packages/" workspace) (
            lib.filter (workspace: lib.hasPrefix "packages/" workspace) workspaces
          );

        coreWorkspacePackages = workspacePackages workspaceClosures.core;
        webWorkspacePackages = workspacePackages workspaceClosures.web;
        contentRendererWorkspaces =
          assert contentRendererClosure.schemaVersion == "1.0.0";
          contentRendererClosure.workspaces;
        contentRendererWorkspacePackages = workspacePackages contentRendererWorkspaces;

        isWorkspacePackagePath = packages: rel:
          lib.any (pkg:
            rel == "packages/${pkg}"
            || lib.hasPrefix "packages/${pkg}/" rel
          ) packages;

        isWorkspaceManifestPath = workspaces: rel:
          rel == "apps"
          || rel == "packages"
          || rel == "tools"
          || lib.any (workspace:
            rel == workspace
            || rel == "${workspace}/package.json"
          ) workspaces;

        isCoreWorkspacePackagePath = isWorkspacePackagePath coreWorkspacePackages;
        isWebWorkspacePackagePath = isWorkspacePackagePath webWorkspacePackages;
        isContentRendererWorkspacePackagePath = isWorkspacePackagePath contentRendererWorkspacePackages;

        isCoreRoutesPath = rel:
          rel == "apps/core"
          || rel == "apps/core/package.json"
          || rel == "apps/core/tsconfig.json"
          || rel == "apps/core/src"
          || rel == "apps/core/src/routes"
          || lib.hasPrefix "apps/core/src/routes/" rel;

        # Source minimale du runtime Core. Important: ne pas dépendre de apps/web,
        # sinon une micro-modification UI invalide le backend et relance une copie
        # coûteuse des dépendances.
        coreRuntimeSrc = lib.cleanSourceWith {
          src = ./.;
          filter = path: type:
            let
              root = toString ./.;
              pathString = toString path;
              rel = if pathString == root then "." else lib.removePrefix (root + "/") pathString;
            in
              rel == "."
              || rel == "package.json"
              || rel == "pnpm-lock.yaml"
              || rel == "pnpm-workspace.yaml"
              || rel == "patches"
              || lib.hasPrefix "patches/" rel
              || rel == "tsconfig.base.json"
              || rel == "tsconfig.build.json"
              || rel == "scripts"
              || rel == "scripts/enforce-package-manager.sh"
              || rel == "apps"
              || rel == "apps/core"
              || lib.hasPrefix "apps/core/" rel
              || rel == "packages"
              || isCoreWorkspacePackagePath rel;
        };

        # Source des dépendances Core. Elle contient uniquement les entrées qui
        # influencent la résolution PNPM: configuration, lockfile, patchs et
        # manifests de la fermeture workspace de @jeremie/core.
        coreDepsSrc = lib.cleanSourceWith {
          src = ./.;
          filter = path: type:
            let
              root = toString ./.;
              pathString = toString path;
              rel = if pathString == root then "." else lib.removePrefix (root + "/") pathString;
            in
              rel == "."
              || rel == ".npmrc"
              || rel == "package.json"
              || rel == "pnpm-lock.yaml"
              || rel == "pnpm-workspace.yaml"
              || rel == "patches"
              || lib.hasPrefix "patches/" rel
              || rel == "scripts"
              || rel == "scripts/enforce-package-manager.sh"
              || isWorkspaceManifestPath workspaceClosures.core rel;
        };

        # Source des dépendances du site. Le contrat TypeScript Core et les
        # sources des packages restent dans `siteSrc`; l'installation PNPM ne
        # dépend que des manifests de la fermeture workspace de @jeremie/web.
        webDepsSrc = lib.cleanSourceWith {
          src = ./.;
          filter = path: type:
            let
              root = toString ./.;
              pathString = toString path;
              rel = if pathString == root then "." else lib.removePrefix (root + "/") pathString;
            in
              rel == "."
              || rel == ".npmrc"
              || rel == "package.json"
              || rel == "pnpm-lock.yaml"
              || rel == "pnpm-workspace.yaml"
              || rel == "patches"
              || lib.hasPrefix "patches/" rel
              || rel == "scripts"
              || rel == "scripts/enforce-package-manager.sh"
              || isWorkspaceManifestPath workspaceClosures.web rel;
        };

        # Source de build du site. Elle exclut le backend runtime et l'infra non
        # nécessaires, mais garde les workspaces importés par Astro.
        siteSrc = lib.cleanSourceWith {
          src = ./.;
          filter = path: type:
            let
              root = toString ./.;
              pathString = toString path;
              rel = if pathString == root then "." else lib.removePrefix (root + "/") pathString;
            in
              rel == "."
              || rel == "package.json"
              || rel == "pnpm-lock.yaml"
              || rel == "pnpm-workspace.yaml"
              || rel == "patches"
              || lib.hasPrefix "patches/" rel
              || rel == "tsconfig.base.json"
              || rel == "tsconfig.build.json"
              || rel == "scripts"
              || rel == "scripts/enforce-package-manager.sh"
              # Importé par apps/web/scripts/sync-j12z-content-export.ts, vérifié par `astro check`.
              || rel == "scripts/mimicontent-export-source.mjs"
              || rel == "scripts/mimicontent-export-source.d.mts"
              || rel == "apps"
              || rel == "apps/web"
              || lib.hasPrefix "apps/web/" rel
              || isCoreRoutesPath rel
              || rel == "packages"
              || isWebWorkspacePackagePath rel;
        };

        # Source immuable minimale du renderer partial-SSG. Les pages Astro
        # non éditoriales sont retirées au moment de matérialiser le workspace;
        # cette source ne garde donc que les workspaces déclarés nécessaires par
        # scripts/content-renderer-closure.json. Les assets publics volumineux
        # vivent dans une dérivation séparée pour ne pas repasser dans les fixups
        # lors d'un changement de code du renderer.
        contentRendererSrc = lib.cleanSourceWith {
          src = ./.;
          filter = path: type:
            let
              root = toString ./.;
              pathString = toString path;
              rel = if pathString == root then "." else lib.removePrefix (root + "/") pathString;
            in
              rel == "."
              || rel == "package.json"
              || rel == "pnpm-workspace.yaml"
              || rel == "tsconfig.base.json"
              || rel == "tsconfig.build.json"
              || rel == "patches"
              || lib.hasPrefix "patches/" rel
              || rel == "apps"
              || rel == "apps/web"
              || rel == "apps/web/public"
              || (lib.hasPrefix "apps/web/" rel && !lib.hasPrefix "apps/web/public/" rel)
              || rel == "packages"
              || isContentRendererWorkspacePackagePath rel;
        };

        contentRendererPublicAssetsSrc = lib.cleanSourceWith {
          src = ./.;
          filter = path: type:
            let
              root = toString ./.;
              pathString = toString path;
              rel = if pathString == root then "." else lib.removePrefix (root + "/") pathString;
            in
              rel == "."
              || rel == "apps"
              || rel == "apps/web"
              || rel == "apps/web/public"
              || lib.hasPrefix "apps/web/public/" rel;
        };

        contentRendererPublicAssets = pkgs.stdenvNoCC.mkDerivation {
          pname = "j12zdotcom-content-renderer-public-assets";
          version = "1.0.0";
          src = contentRendererPublicAssetsSrc;

          installPhase = ''
            set -ex
            mkdir -p "$out"
            cp -r apps/web/public/. "$out/"
          '';
        };

        # Keep Nix dependency resolution on PNPM 9 because this flake
        # currently uses nixpkgs' pnpm_9 hooks and the lockfile is generated
        # with the same major version for patchedDependencies compatibility.
        makePnpmDeps = src: hash: pkgs.pnpm_9.fetchDeps {
          pname = "j12zdotcom";
          version = "1.0.0";
          inherit src hash;
          # Certificats CA nécessaires pour HTTPS vers npm registry
          nativeBuildInputs = [ pkgs.cacert ];

          # Pointer explicitement vers les certificats CA dans le store Nix
          SSL_CERT_FILE = "${pkgs.cacert}/etc/ssl/certs/ca-bundle.crt";
          NODE_EXTRA_CA_CERTS = "${pkgs.cacert}/etc/ssl/certs/ca-bundle.crt";
        };

        pnpmDepsWebHash = "sha256-iNxYTsZMwoLa7aO8xDDGKQflTkCm61AaYZbOLG+R9wg=";
        pnpmDepsCoreHash = "sha256-iUxschFatC5PgkrFwxTZgd6opVBTvmK0f0Q5LyHEkiA=";

        # Dépendances PNPM dédiées au build web: doivent rester stables si un
        # changement touche apps/core hors contrat de routes/types.
        pnpmDepsWeb = makePnpmDeps webDepsSrc pnpmDepsWebHash;

        # Dépendances PNPM runtime Core: restent stables tant que les manifests,
        # le lockfile, la configuration PNPM et les patchs ne changent pas.
        pnpmDepsCore = makePnpmDeps coreDepsSrc pnpmDepsCoreHash;

        # Installation PNPM du site, isolée du code applicatif web. Le premier
        # build peut être lent, mais cette dérivation reste cachée tant que le
        # lockfile/manifests/workspaces partagés ne changent pas.
        webRuntimeDeps = pkgs.stdenv.mkDerivation {
          pname = "j12zdotcom-web-deps";
          version = "1.0.0";
          src = webDepsSrc;

          pnpmDeps = pnpmDepsWeb;

          nativeBuildInputs = buildInputs ++ [ pkgs.pnpm_9.configHook ];

          SHARP_IGNORE_GLOBAL_LIBVIPS = "0";

          buildPhase = ''
            set -ex
            export HOME=$TMPDIR
            export PNPM_HOME=$TMPDIR/.pnpm-home

            unset NODE_ENV
            pnpm install --offline --frozen-lockfile
          '';

          installPhase = ''
            set -ex
            mkdir -p "$out"
            cp .npmrc package.json pnpm-workspace.yaml "$out/"
            cp -r node_modules apps packages "$out/"

            test -e "$out/apps/web/node_modules/astro"
            test -e "$out/apps/web/node_modules/@astrojs/node"
            test -L "$out/apps/web/node_modules/@jeremie/core"
            test -L "$out/apps/web/node_modules/@jeremie/ui"
            test -e "$out/packages/email-templates/package.json"
          '';

          meta = with pkgs.lib; {
            description = "Cached PNPM install for the J12z Astro site";
            homepage = "https://jeremiealcaraz.com";
            license = licenses.mit;
            platforms = platforms.linux ++ platforms.darwin;
          };
        };

        # Build du site Astro. Il réutilise `webRuntimeDeps` par symlinks au lieu
        # de réinstaller/copier/déréférencer node_modules à chaque micro-changement.
        site = pkgs.stdenv.mkDerivation {
          pname = "j12zdotcom";
          version = "1.0.0";
          src = siteSrc;

          nativeBuildInputs = buildInputs;

          SHARP_IGNORE_GLOBAL_LIBVIPS = "0";

          buildPhase = ''
            set -ex
            export HOME=$TMPDIR
            export PNPM_HOME=$TMPDIR/.pnpm-home

            depsRoot="${webRuntimeDeps}"
            # Build sandbox uniquement: copier le magasin PNPM localement évite
            # les bugs Astro/Vite liés aux realpaths /nix/store, sans le recopier
            # dans l'output runtime.
            cp -R -P "$depsRoot/node_modules" node_modules

            for workspaceNodeModules in "$depsRoot"/apps/*/node_modules "$depsRoot"/packages/*/node_modules; do
              if [ -e "$workspaceNodeModules" ]; then
                rel="''${workspaceNodeModules#$depsRoot/}"
                mkdir -p "$rel"
                # Vite/Svelte créent apps/web/node_modules/.vite pendant le build.
                # On copie donc seulement l'arborescence de symlinks PNPM dans un
                # répertoire writable, sans déréférencer les dépendances.
                cp -R -P "$workspaceNodeModules"/. "$rel"/
              fi
            done

            export NODE_ENV=production
            pnpm --filter @jeremie/web build
          '';

          installPhase = ''
            set -ex
            mkdir -p "$out"

            if [ -d "apps/web/dist" ]; then
              cp -r apps/web/dist/* "$out/"
            else
              echo "Error: apps/web/dist directory not found"
              exit 1
            fi

            # Runtime SSR: pointer vers le node_modules web déjà caché. Ne jamais
            # utiliser `cp -rL`: cela duplique tout le graphe PNPM à chaque build.
            ln -s ${webRuntimeDeps}/apps/web/node_modules "$out/node_modules"

            test -e "$out/server/entry.mjs"
            test -e "$out/node_modules/astro"
            test -e "$out/node_modules/@astrojs/node"
          '';

          meta = with pkgs.lib; {
            description = "Site vitrine moderne pour présenter formations et services";
            homepage = "https://jeremiealcaraz.com";
            license = licenses.mit;
            platforms = platforms.linux ++ platforms.darwin;
          };
        };

        contentSyncRuntime = pkgs.stdenv.mkDerivation {
          pname = "j12zdotcom-content-sync-runtime";
          version = "1.0.0";
          src = siteSrc;

          nativeBuildInputs = [ pkgs.makeWrapper ];

          installPhase = ''
            set -ex
            mkdir -p "$out/bin" "$out/apps" "$out/packages"
            cp package.json pnpm-workspace.yaml tsconfig.base.json tsconfig.build.json "$out/"
            cp -r apps/core "$out/apps/core"
            cp -r apps/web "$out/apps/web"
            cp -r packages/. "$out/packages/"
            ln -s ${webRuntimeDeps}/node_modules "$out/node_modules"
            mkdir -p "$out/apps/web/node_modules"
            cp -R -P ${webRuntimeDeps}/apps/web/node_modules/. "$out/apps/web/node_modules/"
            for workspaceNodeModules in ${webRuntimeDeps}/packages/*/node_modules; do
              if [ -e "$workspaceNodeModules" ]; then
                packageName="$(basename "$(dirname "$workspaceNodeModules")")"
                mkdir -p "$out/packages/$packageName/node_modules"
                cp -R -P "$workspaceNodeModules"/. "$out/packages/$packageName/node_modules/"
              fi
            done

            makeWrapper ${pkgs.bun}/bin/bun "$out/bin/sync-content-to-surreal" \
              --chdir "$out" \
              --add-flags "run apps/web/scripts/sync-content-to-surreal.ts"

            test -e "$out/apps/web/scripts/sync-content-to-surreal.ts"
            test -e "$out/apps/web/src/content/events/notion-reset-ete-juin-2026.md"
            test -e "$out/apps/web/node_modules/gray-matter"
            test -e "$out/apps/web/node_modules/@jeremie/core/src/routes/index.ts"
            test -e "$out/apps/web/node_modules/@jeremie/db/src/index.ts"
            test -e "$out/packages/db/src/index.ts"
          '';

          meta = with pkgs.lib; {
            description = "Runtime for syncing Astro content collections to SurrealDB";
            homepage = "https://jeremiealcaraz.com";
            license = licenses.mit;
            platforms = platforms.linux ++ platforms.darwin;
          };
        };

        # Builder immuable des releases de contenu. Il compile le miroir MDX
        # public puis peut le rendre en artefact partial-SSG avec le vrai renderer
        # Astro, sans construire le toplevel Mimosa. L'activation reste dans infra.
        contentReleaseBuilder = pkgs.stdenv.mkDerivation {
          pname = "j12zdotcom-content-release-builder";
          version = "1.0.0";
          src = contentRendererSrc;

          nativeBuildInputs = [ pkgs.makeWrapper ];

          installPhase = ''
            set -ex
            mkdir -p "$out/bin" "$out/apps" "$out/packages"
            cp package.json pnpm-workspace.yaml tsconfig.base.json tsconfig.build.json "$out/"
            cp -r apps/web "$out/apps/web"
            rm -rf "$out/apps/web/public"
            ln -s ${contentRendererPublicAssets} "$out/apps/web/public"

            for packageName in ${lib.escapeShellArgs contentRendererWorkspacePackages}; do
              cp -r "packages/$packageName" "$out/packages/$packageName"
            done

            # Keep dependency stores shared and immutable. The renderer creates
            # its writable dependency farm in scratch space before Astro runs.
            ln -s ${webRuntimeDeps}/node_modules "$out/node_modules"
            ln -s ${webRuntimeDeps}/apps/web/node_modules "$out/apps/web/node_modules"

            for workspace in ${lib.escapeShellArgs contentRendererWorkspaces}; do
              if [ "$workspace" = "apps/web" ]; then
                continue
              fi
              workspaceNodeModules="${webRuntimeDeps}/$workspace/node_modules"
              if [ -e "$workspaceNodeModules" ]; then
                mkdir -p "$out/$workspace"
                ln -s "$workspaceNodeModules" "$out/$workspace/node_modules"
              fi
            done

            makeWrapper ${nodejs}/bin/node "$out/bin/build-j12z-content-release" \
              --chdir "$out" \
              --add-flags "--experimental-strip-types" \
              --add-flags "apps/web/scripts/build-j12z-content-release.ts"

            makeWrapper ${nodejs}/bin/node "$out/bin/build-j12z-content-static-release" \
              --chdir "$out" \
              --prefix PATH : ${lib.makeBinPath [ pkgs.pnpm_9 nodejs ]} \
              --add-flags "--experimental-strip-types" \
              --add-flags "apps/web/scripts/build-j12z-content-static-release.ts"

            makeWrapper ${nodejs}/bin/node "$out/bin/run-j12z-content-release-smoke" \
              --chdir "$out" \
              --add-flags "$out/apps/web/scripts/content-release-nix-smoke.mjs"

            test -e "$out/apps/web/scripts/build-j12z-content-release.ts"
            test -e "$out/apps/web/scripts/build-j12z-content-static-release.ts"
            test -e "$out/apps/web/scripts/content-release.ts"
            test -e "$out/apps/web/scripts/content-static-release.ts"
            test -e "$out/apps/web/node_modules/@astrojs/mdx"
            test -e "$out/apps/web/node_modules/gray-matter"
            test -L "$out/apps/web/node_modules"
            test -L "$out/apps/web/public"
            test -e "$out/apps/web/public/covers/blog/productivite-douce-header.webp"
            test ! -e "$out/apps/core"
            test ! -e "$out/packages/sdk"
            test -e "$out/packages/domain/package.json"
            test -e "$out/packages/shared/package.json"
            test -e "$out/packages/tokens/package.json"
            test -e "$out/packages/ui/package.json"
          '';

          meta = with pkgs.lib; {
            description = "Versioned MDX source and partial-SSG content release builders";
            homepage = "https://jeremiealcaraz.com";
            license = licenses.mit;
            platforms = platforms.linux ++ platforms.darwin;
          };
        };

        # Référence de parité uniquement pour le smoke Magnolia. Elle conserve
        # le graphe historique complet afin de comparer les routes de contenu
        # avec le renderer isolé, sans élargir le package publié ci-dessus.
        contentReleaseFullParityBuilder = pkgs.stdenv.mkDerivation {
          pname = "j12zdotcom-content-release-full-parity-builder";
          version = "1.0.0";
          src = siteSrc;

          nativeBuildInputs = [ pkgs.makeWrapper ];

          installPhase = ''
            set -ex
            mkdir -p "$out/bin" "$out/apps"
            cp package.json pnpm-workspace.yaml tsconfig.base.json tsconfig.build.json "$out/"
            cp -r apps/web apps/core "$out/apps/"
            cp -r packages "$out/packages"
            ln -s ${webRuntimeDeps}/node_modules "$out/node_modules"

            for workspaceNodeModules in ${webRuntimeDeps}/apps/*/node_modules ${webRuntimeDeps}/packages/*/node_modules; do
              if [ -e "$workspaceNodeModules" ]; then
                rel="''${workspaceNodeModules#${webRuntimeDeps}/}"
                mkdir -p "$out/$(dirname "$rel")"
                if [ "$rel" = "apps/web/node_modules" ]; then
                  mkdir -p "$out/$rel"
                  cp -R -P "$workspaceNodeModules"/. "$out/$rel"/
                else
                  ln -s "$workspaceNodeModules" "$out/$rel"
                fi
              fi
            done

            makeWrapper ${nodejs}/bin/node "$out/bin/build-j12z-content-static-release" \
              --chdir "$out" \
              --prefix PATH : ${lib.makeBinPath [ pkgs.pnpm_9 nodejs ]} \
              --add-flags "--experimental-strip-types" \
              --add-flags "apps/web/scripts/build-j12z-content-static-release.ts" \
              --add-flags "--renderer-page-set full"

            test -e "$out/apps/web/scripts/build-j12z-content-static-release.ts"
            test -e "$out/apps/core/package.json"
            test -e "$out/packages/sdk/package.json"
          '';
        };

        # Installation PNPM de Core, isolée des sources applicatives. Les liens
        # workspace sont copiés ensuite dans `coreRuntime`, où ils se résolvent
        # vers les sources complètes grâce à la même arborescence apps/packages.
        coreRuntimeDeps = pkgs.stdenv.mkDerivation {
          pname = "j12zdotcom-core-deps";
          version = "1.0.0";
          src = coreDepsSrc;

          pnpmDeps = pnpmDepsCore;

          nativeBuildInputs = buildInputs ++ [ pkgs.pnpm_9.configHook ];

          buildPhase = ''
            set -ex
            export HOME=$TMPDIR
            export PNPM_HOME=$TMPDIR/.pnpm-home

            unset NODE_ENV
            pnpm install --offline --frozen-lockfile
          '';

          installPhase = ''
            set -ex
            mkdir -p "$out"
            cp .npmrc package.json pnpm-workspace.yaml "$out/"
            cp -r node_modules apps packages "$out/"

            test -e "$out/apps/core/node_modules/hono"
            test -L "$out/apps/core/node_modules/@jeremie/db"
            test -L "$out/apps/core/node_modules/@jeremie/email-templates"
            test -e "$out/packages/email-templates/package.json"
          '';

          meta = with pkgs.lib; {
            description = "Cached PNPM install for the J12z Core runtime";
            homepage = "https://jeremiealcaraz.com";
            license = licenses.mit;
            platforms = platforms.linux ++ platforms.darwin;
          };
        };

        # Runtime backend Core (Hono/Bun): sources workspace + dépendances prod.
        # On évite `bun build` ici: le binaire Bun peut utiliser des instructions CPU
        # non disponibles sur la machine de build Magnolia.
        coreRuntime = pkgs.stdenv.mkDerivation {
          pname = "j12zdotcom-core-runtime";
          version = "1.0.0";
          src = coreRuntimeSrc;

          nativeBuildInputs = buildInputs;

          buildPhase = ''
            set -ex
            export HOME=$TMPDIR
            export PNPM_HOME=$TMPDIR/.pnpm-home

            depsRoot="${coreRuntimeDeps}"
            cp -R -P "$depsRoot/node_modules" node_modules

            for workspaceNodeModules in "$depsRoot"/apps/*/node_modules "$depsRoot"/packages/*/node_modules; do
              if [ -e "$workspaceNodeModules" ]; then
                rel="''${workspaceNodeModules#$depsRoot/}"
                mkdir -p "$rel"
                cp -R -P "$workspaceNodeModules"/. "$rel"/
              fi
            done

            pnpm --filter @jeremie/core build
          '';

          installPhase = ''
            set -ex
            export HOME=$TMPDIR
            export PNPM_HOME=$TMPDIR/.pnpm-home
            export NODE_ENV=production

            # Source déjà filtrée côté Nix: node_modules ne contient plus les
            # dépendances du site Astro. On garde une copie classique après prune
            # plutôt que `pnpm deploy`, qui tente de résoudre un store séparé.
            pnpm prune --prod

            mkdir -p "$out"
            cp package.json pnpm-workspace.yaml "$out/"
            cp -r apps packages "$out/"

            # Préserver les symlinks pnpm relatifs vers node_modules/.pnpm et les
            # packages workspace copiés ci-dessus. Ne pas utiliser -L: cela
            # déréférence et duplique massivement le graphe de dépendances.
            cp -r node_modules "$out/"

            test -e "$out/apps/core/node_modules/hono"
            test -e "$out/apps/core/node_modules/@jeremie/db/src/index.ts"
            test -e "$out/apps/core/node_modules/@jeremie/email-templates"
            test -e "$out/packages/email-templates/package.json"
          '';

          meta = with pkgs.lib; {
            description = "J12z Core backend runtime sources and production dependencies";
            homepage = "https://jeremiealcaraz.com";
            license = licenses.mit;
            platforms = platforms.linux ++ platforms.darwin;
          };
        };

      in
      {
        # Paquets
        packages = {
          default = site;
          site = site;
          site-deps = webRuntimeDeps;
          web-deps-store = pnpmDepsWeb;
          core-deps = coreRuntimeDeps;
          core-deps-store = pnpmDepsCore;
          core-runtime = coreRuntime;
          content-sync = contentSyncRuntime;
          content-release-builder = contentReleaseBuilder;
          content-release-full-parity-builder = contentReleaseFullParityBuilder;
          deps = pnpmDepsWeb;   # compat: alias du store web historique
        };

        # Smoke coûteux et volontairement Linux-only. Il n'est pas inclus dans
        # la publication éditoriale rapide ni dans les checks de chaque push.
        # Le workflow Magnolia dédié l'exécute manuellement ou chaque semaine.
        checks = lib.optionalAttrs (system == "x86_64-linux") {
          content-release-smoke = pkgs.runCommand "j12zdotcom-content-release-smoke" {
            nativeBuildInputs = [ nodejs ];
          } ''
            export HOME="$TMPDIR"
            ${nodejs}/bin/node ${contentReleaseBuilder}/apps/web/scripts/content-release-nix-smoke.mjs \
              --builder ${contentReleaseBuilder} \
              --full-builder ${contentReleaseFullParityBuilder} \
              --fixture ${./apps/web/scripts/fixtures/content-release-smoke} \
              --profile smoke \
              --workdir "$TMPDIR/content-release-smoke" \
              --max-warm-ms 60000 \
              --output "$out/smoke"
            ${nodejs}/bin/node ${contentReleaseBuilder}/apps/web/scripts/content-release-nix-smoke.mjs \
              --builder ${contentReleaseBuilder} \
              --full-builder ${contentReleaseFullParityBuilder} \
              --fixture ${./apps/web/src/content/generated/j12z-content/prod} \
              --profile current \
              --workdir "$TMPDIR/content-release-current-mirror" \
              --max-warm-ms 60000 \
              --output "$out/current"
            test -s "$out/smoke/result.json"
            test -s "$out/current/result.json"
          '';
        };

        # Shell dev
        devShells.default = pkgs.mkShell {
          buildInputs = buildInputs ++ (with pkgs; [
            git
            docker
            docker-compose
            process-compose
            caddy
            jq              # JSON processor
            bun             # JS runtime
            surrealdb       # SurrealDB CLI
          ]);
          shellHook = ''
            echo "🚀 Environnement de développement j12zdotcom"
            echo "Node.js: $(node --version)"
            echo "pnpm: $(pnpm --version)"
            echo
            echo "Commandes:"
            echo "  just dev-web - Dev server (apps/web)"
            echo "  just         - Liste des recettes"
            echo
          '';
        };

        # Apps
        apps = {
          dev = {
            type = "app";
            program = "${pkgs.writeShellScript "dev" ''
              ${pkgs.pnpm_9}/bin/pnpm --filter @jeremie/web dev
            ''}";
          };
          build = {
            type = "app";
            program = "${pkgs.writeShellScript "build" ''
              ${pkgs.pnpm_9}/bin/pnpm --filter @jeremie/web build
            ''}";
          };
        };
      }
    );
}
