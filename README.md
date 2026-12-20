# Sonrisa POS — offline-capable restaurant register

**Status: acceptance/testing release; not production certified.**

- Live demo / PWA install: https://oecstrading.github.io/Sonrisa-POS/
- Familiar tile-and-ticket register, three inventory locations, menu/recipes, purchasing, shifts and reports.
- After first cached load, one device can run the PWA offline; storage stays local to that browser profile.
- Windows local launcher: extract the ZIP, then run `Start_Sonrisa_PWA.cmd` with Python 3 available.
- See [2027 launch and security checklist](SONRISA_2027_LAUNCH_READINESS.md) **before accepting real transactions**.

This is not Loyverse software or an exact copyrighted interface copy. It uses an original Sonrisa visual theme and a familiar restaurant POS layout.

**Warning:** Demo PINs and sample data are in public HTML. No true staff security, cross-device sync, integrated acquiring, automatic backups or tested ACID database. Use a dedicated test environment and get signed operational acceptance before any production cutover.
