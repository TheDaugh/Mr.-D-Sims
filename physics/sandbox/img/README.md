# Character parts for the Proving Ground lab

Each target is built from separate part pictures (head, torso, arms, legs) so the lab can make it floppy when it is hit. `parts/parts.json` lists, for every character, the parts, their joints and limits, and a `f` view (front, used in the driver's view) and a `q` view (three-quarter, used by the side camera). The page loads that file with `fetch`, so open the lab from a web server (Netlify, or `python3 -m http.server`); from `file://` it shows grey stand-ins.

Characters: `toilet`, `tpose`, `bean`, `chad`, `megamind`, `mrd`, `doge`, `chungus`.

## How they were made

`proving-ground-stls.zip` holds the low-poly 3D models (STL, metres, Z up, front toward -Y). `src/` has the same files plus `parts.py` and `ras.py`. `parts.py` paints the parts (skin, clothes, hair, shoes, face details), splits each model into its connected pieces, renders each piece for the two views, and writes the skeleton (joint positions, masses, limits) into `parts.json`. `doge` and `chungus` have no STL, so they are built from boxes and ellipsoids.

The `mrd` head is enlarged and carries a photo on the front. To rebuild (needs Python 3, numpy, Pillow):

    cd physics/sandbox/img/src
    MRD_PHOTO=/path/to/photo.jpg python3 parts.py   # writes into ./out
    cp out/* ../parts/

`parts.py` crops the photo box for the current head shot; adjust the crop line if the photo framing differs.

## Changing a character

Edit the paint rules or the skeleton (`SK`) in `parts.py` and rebuild. Each skeleton entry is a part with a parent joint, a mass share, and a distance limit that keeps the limb from folding or stretching too far.
