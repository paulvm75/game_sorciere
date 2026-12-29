# Where the city comes from

The Paris one flies over in v2 is the real one, at one unit to the metre, turned so that the quay of the story lies on the Quai des Célestins.

| What | Source | Licence |
|---|---|---|
| Houses (walls, heights, materials), streets, river, canals, bridges, woods, railways | IGN, BD TOPO, through data.geopf.fr | Licence Ouverte / Etalab 2.0. Credit: IGN BD TOPO |
| Relief | IGN, RGE ALTI | Licence Ouverte / Etalab 2.0. Credit: IGN RGE ALTI |
| Trees, street lamps, gardens | Ville de Paris, opendata.paris.fr | ODbL 1.0. Credit: Ville de Paris |

`a/paris_trees.bin`, `a/paris_lamps.bin` and `a/paris_ground*.jpg` are derived from the ODbL data and are offered under the same ODbL 1.0 licence.

The monuments (`a/paris_mon.glb`, `a/paris_br.glb`) were modelled for this game by the scripts in `tools/lm.py`, `tools/lm2.py` and `tools/paris/bridges.py`.

To build it all again: `tools/paris/get.py` and `alti.py` fetch the data, `frame.py` sets the axes, then `all.sh`.
