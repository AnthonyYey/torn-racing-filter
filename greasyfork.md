# Torn Racing Filter

Find a custom race to join in seconds. This script adds a filter bar on top of the **Custom Events** list at the Torn City Raceway.

![Filter bar on desktop](https://firebasestorage.googleapis.com/v0/b/torn-ranked-war-reports.firebasestorage.app/o/racing%2Fdesktop.png?alt=media&token=69449adc-dd2e-4463-9ab8-9f13a79bfa36)

## Features

- **Search** by race name, track or car ("class e", "docks", "trident")
- **Max laps**: hide the 100-lap marathons
- **Max join fee**: type `0`, `100k` or `3m`
- **Hide private races** (password protected)
- **Hide full races**
- **Hide races you have no suitable car for**
- **Sort by start time**: the soonest races go to the top
- Shows how many races match, like `20 / 43 races`
- Remembers your filters between visits

**Tip:** tick *Hide full* and *Sort by start time* together. The first race in the list is then the next one you can actually join.

## Works on

- Desktop: Tampermonkey or Violentmonkey (Chrome, Firefox, Edge, Safari)
- Mobile: **Torn PDA**, plus any mobile browser that runs userscripts

The bar adapts to small screens:

![Filter bar on mobile](https://firebasestorage.googleapis.com/v0/b/torn-ranked-war-reports.firebasestorage.app/o/racing%2Fmobile.png?alt=media&token=d34b031f-bfe2-4929-a416-1d94d8130b5e)

## How to use

1. Install the script.
2. Go to **Raceway → Custom Events**.
3. The filter bar is right above the races list.

## Safe and private

- It only changes how the list is **displayed**. It never clicks, joins or sends anything for you.
- No API key needed, no requests to other websites, no tracking.
- Your filter settings are only stored in your own browser (`localStorage`).

## Feedback

Found a bug, or want another filter? Leave a comment here or send a message in game to **AnthonyGSA**.
