# torn-racing-filter

Userscript (Tampermonkey / Torn PDA) that adds a filter bar to the Custom Events race list on `torn.com/page.php?sid=racing`.

Filters: search by name/track/car, max laps, max join fee (`100k`, `3m`), hide password-protected, hide full, hide races you have no suitable car for, sort by start time (soonest first). Settings are saved in `localStorage`.

Install: open `torn-racing-filter.user.js` raw in a browser with Tampermonkey, or add it in Torn PDA's userscripts.

Test: `node test.js`
