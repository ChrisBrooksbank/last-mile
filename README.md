<div align="center">

# 🛵 LAST MILE

<!-- hub-link -->
> Part of [Chris's app hub](https://chrisbrooksbank-hub.netlify.app) - a directory of all my deployed apps.
<!-- /hub-link -->

### *an endless night shift as a London delivery rider, seen over the handlebars*

[![live demo](https://img.shields.io/badge/live-demo-ff5a5f?style=flat-square)](https://last-mile-london-ride.netlify.app/)
![no build](https://img.shields.io/badge/build-none-1fbf8f?style=flat-square)
![Three.js](https://img.shields.io/badge/Three.js-r160-1fbf8f?style=flat-square)
![audio](https://img.shields.io/badge/audio-100%25%20synthesised-ff5a5f?style=flat-square)
![assets](https://img.shields.io/badge/image%20files%20loaded-0-4b9bff?style=flat-square)
![vanilla js](https://img.shields.io/badge/vanilla-JavaScript-f7c948?style=flat-square)

<img src="docs/media/soho-webgl.png" alt="Riding down a wet Soho street at night, headlight on, oncoming traffic, the sat-nav glowing on the phone mount" width="960">

**The rain's coming in sideways off Wardour Street. The phone pings. £4.15 for 1.3 miles.**
**Go on then.**

### [▶ Watch the shift live: last-mile-london-ride.netlify.app](https://last-mile-london-ride.netlify.app/)

</div>

---

## What this is

**Last Mile** is a procedurally generated, first-person, *non-interactive* simulation of one never-ending shift on an electric moped, delivering takeaways across London.

You don't play it. You **watch** it, the way you'd watch rain on a window, a fish tank or a late-night bus. There's nobody to steer. The rider takes offers and turns down bad ones, filters past stationary traffic, waits at red lights, swings round corners, parks up, walks to doors, climbs stairwells that are never the right stairwell, buzzes intercoms nobody answers, reads out four-digit codes, says *"Cheers, have a good one"* and does it all again.

The browser generates the streets, shopfronts, traffic, people and weather as the rider moves. Three.js and the voice tracks are served with the app.

> *It's a screensaver with a work ethic.*

<div align="center">
<img src="docs/media/corner-swing.gif" alt="The camera swings round a corner in Camden, both streets rendered as the moped leans into the turn" width="49%">
<img src="docs/media/doorstep.gif" alt="Walking up a hedged front path to a green front door in Kensington, takeaway bag in hand" width="49%">
<br>
<sub><i>left: a real corner swing, with both streets drawn and the camera rotating · right: up the path, bag in hand, to a door you've never seen before</i></sub>
</div>

---

## ▶️ Start your shift

There's nothing to install. It's a static site.

```bash
git clone https://github.com/ChrisBrooksbank/last-mile.git
cd last-mile
python serve.py            # or: python -m http.server 8123
```

Open **http://localhost:8123** and press **Start the shift**. Browsers only allow sound after a click, and you want the sound.

| key | does |
|---|---|
| `M` | mute / unmute |
| `F` | fullscreen (strongly recommended, lights off, headphones on) |

---

## 📸 A shift, in stills

| | |
|:---:|:---:|
| <img src="docs/media/offer.png" alt="A delivery offer on the phone: £3.50 for 1.1 miles, Lemongrass Thai Kitchen, stuck in Kensington traffic"> | <img src="docs/media/rain-taxi.png" alt="Behind a black cab in the rain at night, headlight beam lighting the wet road"> |
| **13:00, Kensington.** £3.50 for 1.1 miles. The thumb hovers. | **21:03, Soho.** Rain, a black cab, and Frith Street coming up on the right. |
| <img src="docs/media/shop.png" alt="Inside a sit-down restaurant: two chefs behind the counter, a takeaway bag waiting to be scanned, another courier in hi-vis"> | <img src="docs/media/stairs.png" alt="Looking up a long, narrow stairwell in a Hackney estate block, bag in hand. Caption: No lift. Of course."> |
| **The pickup.** Scan the bag. Another rider's been waiting thirty minutes. | **The estate.** *"No lift. Of course."* |
| <img src="docs/media/door.png" alt="A customer opening her front door, the hallway lit warm behind her"> | <img src="docs/media/selfie.png" alt="The rider filming a sponsored spot to camera for Holy Water flavour drops, with a discount code card"> |
| **The doorstep.** *"Could I get your four-digit code, please?"* | **The side hustle.** A word from our sponsor, which is him. |
| <img src="docs/media/canary.png" alt="Riding through the glass towers of Canary Wharf at lunchtime, trees and tall offices"> | <img src="docs/media/fog.png" alt="Brixton at night in thick fog, headlights and street lamps blooming"> |
| **12:33, Canary Wharf.** Glass, money, a lobby and a lift. | **22:32, Brixton.** Fog rolls in. Headlight on. |

---

## 🌧️ What's in the city

**Nine districts, each with its own character.** Street names, building stock, traffic, how busy the pavements are, how many trees, how far back the houses sit and what kind of door you'll end up knocking on.

| District | Vibe | You'll probably be delivering to… |
|---|---|---|
| **Soho** | brick, neon, shopfronts all the way down | a flat above a shop on Dean Street |
| **Shoreditch** | warehouses, graffiti, Redchurch Street | a converted-loft buzzer |
| **Camden** | painted terraces, market noise | a flat, a house, or straight to the door |
| **Kensington** | white stucco, black railings, hedges | a front path and a big door |
| **Islington** | Georgian terraces, Upper Street | a house with three steps up |
| **Brixton** | Electric Avenue, Coldharbour Lane | an estate, a flat, a house |
| **Peckham** | Rye Lane, Bellenden Road | anything at all |
| **Hackney** | estates, Broadway Market | Block C. You're at Block B. |
| **Canary Wharf** | glass towers, wide boulevards | a lobby, a lift, the 14th floor |

**Things that happen, unprompted:**

- 📱 **Offers** arrive with pay, distance, restaurant and drop-off. He works out pay-per-mile, weighs up the rain and how quiet it's been, then accepts or swipes away (*"£3.20 for that? No thanks."*).
- 🚦 **Traffic** with car following, braking, red/amber/green signals, cross traffic at junctions, buses on real route numbers, black cabs, vans and cyclists. The rider **filters** to the front at red lights and **overtakes** slow traffic when the oncoming lane is clear.
- 🚑 **Sirens.** Ambulances and police cars come through with Doppler-shifted, panned two-tone sirens and blue light washing over everything. *"It's all kicking off."*
- 🧍 **People** with faces, hair, coats, umbrellas in the rain and phones in their hands. They stop to chat ("Long time no see!"), cross at zebras, and walk across side roads. The rider waits for them.
- 🍜 **Restaurants:** fast-food counters, dark ghost kitchens and proper sit-down places, with staff who are ready, nearly ready, *really* not ready, or have already handed your order to someone else.
- 🚪 **Doorsteps:** garden paths, hedges, front steps, intercoms, lifts, stairwells, corridors of numbered doors, wrong blocks, customers who don't answer, dogs that do.
- 🌦️ **Weather and time:** a real day/night cycle with sunsets, street lamps flickering on and lit windows, plus clear, cloudy, overcast, drizzle, rain and fog drifting from one to the next. Raindrops bead on the visor and the road turns into a mirror.
- 🎙️ **Voices** use three locally rendered British English voices. Variable dialogue such as delivery codes uses browser speech synthesis.
- 🔊 **Sound:** motor whine rising with speed, tyre roar, rain, wind, distant city hum, kitchen clatter, doorbells, door creaks, the *ping* of a new order and the *ka-ching* of a finished one. Every sound is generated with the WebAudio API. There are no audio files.

---

## 🕰️ A short history of getting food to your door in London

Last Mile is a love letter to a job that's newer than it looks, and older than it looks too.

**1810.** Sake Dean Mahomed opens the **Hindoostane Coffee House** near Portman Square, generally credited as Britain's first Indian restaurant. It didn't last long, but the idea did. **Veeraswamy** opened on Regent Street in **1926** and is still serving.

**1860s.** Somewhere in the East End, fried fish (a Sephardic Jewish tradition) meets chips. **Joseph Malin** is usually credited with one of the first fish-and-chip shops, around **1860**. London has had takeaway ever since. It just used to be something you went and got yourself.

**1930s–50s.** The street furniture in this sim arrives. **Belisha beacons**, named after transport minister Leslie Hore-Belisha, appear in **1934**. The stripes that turn a crossing into a **zebra crossing** follow in **1951**. Watch for them flashing at night. The **Routemaster** enters service in **1956**, and the red double-decker becomes London's moving postcard.

**1958.** Honda launches the **Super Cub**, the humble step-through that will go on to sell more than 100 million and become the most produced motor vehicle in history. Scooters and step-throughs become the default way to carry *stuff* through cities.

**1965.** **PizzaExpress** opens on Wardour Street in Soho, a few streets away from where this simulation likes to start your shift.

**1980s.** The golden age of the **motorcycle dispatch rider**. Before email, documents moved across London in panniers. Thousands of couriers with radios clipped to their jackets raced between the City, Soho's film houses and the ad agencies. Then the fax machine arrived, then email, and the couriers had to find something else to carry.

**2010s.** That something else was dinner. App-based delivery took London in a few years. **Deliveroo** was founded here in **2013**, and others followed. The "**last mile**", a logistics term for the final and most expensive leg of any delivery, now meant a person on a bike or moped, a phone on the handlebars, an insulated box and a four-digit code. **Dark kitchens** appeared too: restaurants with no dining room, just a unit, a shutter and a queue of riders outside.

**Now.** The petrol scooter is giving way to the **electric moped**, which is what you're riding: quiet enough that you hear the rain, the buses and the city. That's the sound this simulation is built around.

> The last mile is the hardest mile: wrong blocks, broken lifts, no answer, no parking, a pinned location in the middle of a park. Every courier has these stories. Last Mile tries to tell them without a word of narration, just by letting the shift happen.

---

## 🛠️ How it's built

The 299 pre-rendered dialogue clips in `audio/` were generated locally with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) using `bm_lewis`, `bm_george` and `bf_emma`. Each MP3 is indexed by start time and duration in `js/voices.js`.

**No build step.** Open the site through a local web server in a WebGL 2 browser. Three.js r160 is bundled with its MIT licence in `js/vendor/`.

- **Street rendering** combines Three.js geometry, a directional shadow map, wet-road reflections and a rear camera with Canvas artwork. Both streets share a frame while the rider follows a cubic Bézier through each turn.
- **Procedural facades** use colour and emission maps, projecting signs and architectural trim. Shop windows sample a layered interior behind the glass.
- **Occlusion** uses a shared depth buffer for the 3D models and distance bands for painted street furniture.
- **Headlight as a light map.** The beam is rendered as a separate intensity map and multiplied into the frame, so white lines and car paint light up while dark tarmac stays dark.
- **The story is a coroutine.** The whole shift (`mainStory → waitForOrder → doPickup → doDelivery → postTrip`) is one long JavaScript generator that yields waits and conditions. A second coroutine runs one-off scenes like the spot to camera.
- **Everything is seeded.** Each street plan carries a seed, so a street is the same street however many times it gets rebuilt.

| file | what lives there |
|---|---|
| `js/core.js` | maths, weather, daylight, fog, districts, cuisines, palettes |
| `js/world.js` · `js/world2.js` | street generation, traffic sim, rider autopilot, corner swings, pedestrians |
| `js/render.js` · `js/city.js` · `js/geometry.js` | projection, street geometry, lighting, reflections and compositing |
| `js/facade.js` · `js/storefront.js` | procedural building and shop textures |
| `js/cars.js` · `js/cockpit.js` · `js/vehicles.js` · `js/vehicles2.js` · `js/bus.js` · `js/trees.js` | cars, cabs, vans, double-deckers, the moped, the headlight, lamps, plane trees |
| `js/people.js` · `js/figures.js` | animated 3D pedestrians and illustrated close-ups |
| `js/tunnel.js` · `js/scenes.js` · `js/shops.js` · `js/interiors.js` | paths, stairwells, corridors, restaurant interiors and phone UI |
| `js/selfie.js` | the sponsored spot to camera |
| `js/story.js` | the shift itself |
| `js/audio.js` · `js/voices.js` | Web Audio soundscape and dialogue playback |
| `js/main.js` | frame loop, camera, HUD, ambient events |

---

## 🧪 Debug URL parameters

Bend the shift to your will by adding these to the address:

| param | example | does |
|---|---|---|
| `t` | `?t=18.5` | start hour (18.5 is 18:30) |
| `w` | `?w=rain` | pin the weather: `clear` `cloudy` `overcast` `drizzle` `rain` `fog` |
| `d` | `?d=camden` | starting district: `soho` `shoreditch` `camden` `kensington` `islington` `brixton` `canary` `peckham` `hackney` |
| `dest` | `?dest=tower` | force the drop type: `house` `direct` `flat` `estate` `tower` |
| `outcome` | `?outcome=long` | force the pickup outcome: `ready` `short` `long` `gone` `stolen` |
| `venue` | `?venue=ghost` | restaurant style: `fast` `ghost` `sit` |
| `speed` | `?speed=8` | run the simulation faster |
| `seed` | `?seed=440937` | start with a repeatable street layout |
| `clock` | `?clock=60` | sim seconds per real second for the time of day (default 6) |
| `dpr` | `?dpr=1` | force the pixel ratio (lower is faster) |
| `siren` · `merch` | `?siren&merch` | bring the ambulance / spot to camera forward |

Try **`?t=21&w=rain&d=soho`** for the full neon-and-wet-tarmac experience, or **`?t=7.5&w=fog&d=hackney`** for the early shift nobody wants.

---

<div align="center">

**Another one done.**
*Good. Next.*

🛵💨

</div>
