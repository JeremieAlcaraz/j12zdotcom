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

        coreWorkspacePackages = [
          "auth"
          "db"
          "domain"
          "mailing"
          "ntfy"
          "shared"
        ];

        isCoreWorkspacePackagePath = rel:
          lib.any (pkg:
            rel == "packages/${pkg}"
            || lib.hasPrefix "packages/${pkg}/" rel
          ) coreWorkspacePackages;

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

        # Snapshot PNPM offline pour build pur Nix
        pnpmDeps = pkgs.pnpm_9.fetchDeps {
          pname = "j12zdotcom";
          version = "1.0.0";
          src = ./.;
          # Hash correct après optimisations
          hash = "sha256-9613qZceZSs8t8Eg977DPkDbOH/nngGRwJSJchm0MPs=";
          # Certificats CA nécessaires pour HTTPS vers npm registry
          nativeBuildInputs = [ pkgs.cacert ];

          # Pointer explicitement vers les certificats CA dans le store Nix
          SSL_CERT_FILE = "${pkgs.cacert}/etc/ssl/certs/ca-bundle.crt";
          NODE_EXTRA_CA_CERTS = "${pkgs.cacert}/etc/ssl/certs/ca-bundle.crt";
        };

        # Build du site Astro
        site = pkgs.stdenv.mkDerivation {
          pname = "j12zdotcom";
          version = "1.0.0";
          src = ./.;

          # Expose pnpmDeps au hook
          inherit pnpmDeps;

          # Le hook configure PNPM pour utiliser pnpmDeps en offline
          nativeBuildInputs = buildInputs ++ [ pkgs.pnpm_9.configHook ];

          # Env
          # On veut que sharp utilise la libvips système (et non les binaires téléchargés)
          SHARP_IGNORE_GLOBAL_LIBVIPS = "0";

          buildPhase = ''
            set -ex
            export HOME=$TMPDIR
            export PNPM_HOME=$TMPDIR/.pnpm-home

            # Installer AVEC devDependencies pour que les plugins Astro (ex: @astrojs/mdx) soient présents
            unset NODE_ENV
            pnpm install --offline --frozen-lockfile

            # Build en mode production (uniquement apps/web)
            export NODE_ENV=production
            pnpm --filter @jeremie/web build
          '';

          installPhase = ''
            set -ex
            mkdir -p "$out"

            # Copier le build de apps/web
            if [ -d "apps/web/dist" ]; then
              cp -r apps/web/dist/* "$out/"
            else
              echo "Error: apps/web/dist directory not found"
              exit 1
            fi

            # Supprimer les devDependencies (plus rapide que reinstall)
            export NODE_ENV=production
            pnpm prune --prod

            # Copier node_modules avec -L pour déféréencer les symlinks pnpm workspace
            cp -rL apps/web/node_modules "$out/"
          '';

          meta = with pkgs.lib; {
            description = "Site vitrine moderne pour présenter formations et services";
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

          inherit pnpmDeps;

          nativeBuildInputs = buildInputs ++ [ pkgs.pnpm_9.configHook ];

          buildPhase = ''
            set -ex
            export HOME=$TMPDIR
            export PNPM_HOME=$TMPDIR/.pnpm-home

            unset NODE_ENV
            pnpm install --offline --frozen-lockfile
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
          core-runtime = coreRuntime;
          deps = pnpmDeps;   # expose uniquement pour recalculer le hash rapidement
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
