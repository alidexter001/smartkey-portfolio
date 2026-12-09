# CrackMe Reverse Engineering Lab

Cybersecurity · Challenge author & reverse engineer

From C source to Windows binaries.

I wrote C challenges and traced their compiled checks in IDA. I also built a Python command-line tool to inspect the application tickets Steam issues for games on my account.

The collection includes five C source files, an IDA analysis database for the hard challenge, and reference tables for translating values between ASCII, hex, and binary.

#### Steam ticket inspection tool

I built `steam_denuvo.py.txt` to study what Steam returned when I requested an encrypted ticket for a game I owned. I used it to look up games by title, request a ticket for the selected app ID, and save the returned bytes as Base64 for later inspection.

Technologies: C, Python, IDA, Steam API, Static binary analysis

[Case study by Ali Alaoui](https://alialaoui.is-a.dev/projects/crackme.html)
