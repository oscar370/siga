{ pkgs, config, ... }: {
  env = {
    SeedPasswords__Admin = "Admin123!";
    SeedPasswords__Auditor = "Auditor123!";

    BACKEND_URL = "http://localhost:5062";
  };

  packages = [ pkgs.nixfmt ];

  languages = {
    # devenv.sh/languages/dotnet/
    dotnet = {
      enable = true;
      package = pkgs.dotnetCorePackages.sdk_10_0;
    };

    # devenv.sh/languages/javascript/
    javascript = {
      enable = true;
      pnpm.enable = true;
    };
  };

  services = {
    # devenv.sh/services/postgres/
    postgres = {
      enable = true;
      listen_addresses = "127.0.0.1";
      port = 5432;
      initialDatabases = [ { name = "sigadb"; } ];
      initialScript = ''
        CREATE USER postgres WITH SUPERUSER PASSWORD 'postgres';
        GRANT ALL PRIVILEGES ON DATABASE sigadb TO postgres;
      '';
    };
  };

  processes = {
    backend = {
      exec = "dotnet watch --non-interactive";
      cwd = "${config.devenv.root}/SigaBackend";
      after = [ "devenv:processes:postgres" ];
    };

    frontend = {
      ports.http.allocate = 3000;
      exec = "pnpm dev --port ${toString config.processes.frontend.ports.http.value}";
      cwd = "${config.devenv.root}/siga-frontend";
    };
  };
}
