# Windows Process Watcher

Developer tools · Systems developer

Process history for Windows troubleshooting.

I built a PowerShell tool to answer a question Task Manager makes hard to revisit later. Which process ran, how was it launched, and when did it disappear?

The watcher compares process snapshots and writes a CSV with the executable path, command line, and first and last observation times. Exclusions keep routine browser and Windows activity out of the log.

Technologies: PowerShell, Windows CIM, CSV

[Case study by Ali Alaoui](https://alialaoui.is-a.dev/projects/windows-process-watcher.html)
