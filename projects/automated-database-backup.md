# Automated Database Backup System

Infrastructure · Infrastructure engineer

Verified local backups for MariaDB.

I automated the steps from stopping MariaDB for a consistent backup to downloading and checking the archive. If the database was running before the backup, the script attempts to bring it back online even when a step fails.

The PowerShell script uses the Pterodactyl API to request a server backup and wait for completion. It checks the download against the available backup metadata before remote cleanup and applies a retention policy to local copies.

Technologies: PowerShell, MariaDB, Pterodactyl API

[Case study by Ali Alaoui](https://alialaoui.is-a.dev/projects/automated-database-backup.html)
