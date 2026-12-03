# Store listing — English

Chrome Web Store and Edge Add-ons. Name and summary come from `extension/public/_locales/en/messages.json`.

## Name (≤ 75)

Perigee.info – space live tracker

## Summary (≤ 132)

Follow the ISS, Voyager 1, a Mars orbiter or any of 16,000 objects live in 3D, in your browser's side panel.

## Category

Education

## Description

This extension from Perigee.info puts the objects of space in your browser's side panel: pick up to three of them and watch them move, live, in 3D, next to whatever page you are reading.

TRACK ANY OBJECT
• More than 16,000 objects: every active Earth satellite (the ISS, Tiangong, Hubble, Starlink…), the spacecraft orbiting the Moon and Mars, the probes crossing the solar system (Voyager 1 and 2, New Horizons, Parker Solar Probe, JWST…), the planets and their moons, comets, notable asteroids, landing sites.
• Search from the first letter, by name, NORAD catalogue number, COSPAR identifier or JPL Horizons id.

LIVE READINGS
• Earth satellites: altitude, speed, the country or sea below, sunlight or the Earth's shadow.
• Orbiters of the Moon and Mars: altitude and speed around them.
• Probes, planets and small bodies: distance from the Earth and the Sun (km and au), light travel time, speed.
• Rovers and landing sites: their place on Mars, the Moon or another body, and the distance each rover has driven.
• Values update every second, and the panel says when a position is extrapolated or a public trajectory has ended.

A 3D VIEW THAT ADAPTS
• By default, the Sun, the planets and the dwarf planets; each tracked object gets its own colour and label.
• Recenter: the closest view holding your three objects.
• Follow: jump to an object in its own view, the Earth, the Moon, Mars or the solar system, with its 3D model when NASA publishes one.
• View in Perigee: open the full app on that object in a new tab.

HONEST AND OPEN
• Positions are computed in your browser from public data: CelesTrak orbital elements, NASA/JPL Horizons ephemerides, astronomy-engine. Each reading comes with its data's age and state.
• For education and curiosity, not for navigation or conjunction assessment.
• English and French, following your browser's language.
• Free and open source (MIT): https://github.com/dlamarre-dev/Perigee

PRIVACY
The extension asks only for the side panel and its own storage (your three objects and the language). It cannot see the pages you visit, collects nothing and sends nothing about you. Details: https://perigee.info/privacy.html#extension

## Single purpose

Show Perigee's live 3D view of objects in space and track up to three of them in the browser's side panel.

## Permission justifications

- sidePanel: The extension's whole interface is a side panel, opened from its toolbar button.
- storage: Remembers the three objects chosen and the interface language between sessions.

## Remote code

No. All the extension's code is in the package. The side panel embeds the public website perigee.info (the project's own site) in an iframe: a web page, not code executed by the extension.

## Data usage

Collects no user data.

## Links

- Website: https://perigee.info/
- Support: https://github.com/dlamarre-dev/Perigee/issues
- Privacy policy: https://perigee.info/privacy.html#extension

## Images

`images/en/`: `screenshot-1-iss` … `screenshot-5-mars` (1280 × 800), `promo-440x280`, `marquee-1400x560`, each as `.png` and `.jpg`; icon `../public/icons/icon-128.png`.
