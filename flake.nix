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

        # Snapshot PNPM offline pour build pur Nix
        pnpmDeps = pkgs.pnpm_9.fetchDeps {
          pname = "j12zdotcom";
          version = "1.0.0";
          src = ./.;
          # Hash mis à jour le 2026-01-21 pour les pages test SSR (Linux x86_64)
          hash = "sha256-oyV/yoDzqsFMUxq+i16cr6/O/Izjrx3LNuqW1MvzvBo=";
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

            # Installer les dépendancies de production uniquement pour le runtime SSR
            export HOME=$TMPDIR
            export PNPM_HOME=$TMPDIR/.pnpm-home
            export NODE_ENV=production
            pnpm install --prod --offline --frozen-lockfile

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

      in
      {
        # Paquets
        packages = {
          default = site;
          site = site;
          deps = pnpmDeps;   # expose uniquement pour recalculer le hash rapidement
        };

        # Shell dev
        devShells.default = pkgs.mkShell {
          buildInputs = buildInputs ++ (with pkgs; [
            git
            docker
            docker-compose
            process-compose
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
