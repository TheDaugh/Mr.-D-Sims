# Character sprites for the Proving Ground lab

The lab shows each target as a picture in the first-person view (`<name>.png`, front) and the side camera (`<name>_side.png`, three-quarter view, facing left). Any missing picture falls back to a grey stand-in.

Characters: `toilet`, `tpose`, `bean`, `chad`, `megamind`, `mrd`, `doge`, `chungus`.

## How they were made

`proving-ground-stls.zip` holds the low-poly 3D models (STL, metres, Z up, front toward -Y). `src/` has the same files plus `build.py` and `ras.py`, which paint the parts (skin, clothes, hair, shoes, face details) and render the two views. `doge` and `chungus` have no STL, so `build.py` builds them from boxes and ellipsoids.

The `mrd` head is enlarged and carries a photo on the front. To rebuild with a different photo:

    cd physics/sandbox/img/src
    MRD_PHOTO=/path/to/photo.jpg python3 build.py   # writes into ./out
    cp out/*.png ..

`build.py` crops the photo box for the current head shot; adjust the crop line if the photo framing differs. Requires Python 3 with numpy and Pillow.

## Adding your own pictures

Drop `<name>.png` (and optionally `<name>_side.png`) here. A plain solid background is keyed out automatically and empty margins are trimmed. Feet should touch the bottom edge.
