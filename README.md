# PlankTally · flooring layout planner

[Open the planner](https://planktally.pages.dev/) · [Check a leftover](https://planktally.pages.dev/stagger-checker) · [Balance the edge rows](https://planktally.pages.dev/first-last-row) · [How the math works](https://planktally.pages.dev/method)

PlankTally plans straight runs of equal-size luxury vinyl plank (LVP) or laminate in a rectangular room. It draws each plank, numbers the rows, identifies saved ends that can start later rows and compares the number of boxes in both directions. A printable plan and a CSV cut list are available without a sign-in.

## Which tool fits the job?

| Situation | Inputs | Result |
| --- | --- | --- |
| [I have a room and a carton label](https://planktally.pages.dev/) | Two wall lengths, plank length and face width, gap per wall, minimum end cut and stagger, kerf, pieces per box, spare percentage and optional price | Drawing, rip widths, starter lengths, middle planks, end cuts, offcut sources, cut waste, boxes and optional stock cost |
| [My last row is too narrow](https://planktally.pages.dev/first-last-row) | Width across the boards, face width, wall gap | Full-start remainder, balanced edge widths and amount to rip |
| [I have two rows down and a spare piece](https://planktally.pages.dev/stagger-checker) | Clear run, full length, two earlier starters, candidate offcut and product limits | Closest joint distance, length at the far wall, near-H warning and a possible alternative |
| [I am deciding between nine and ten cartons](https://planktally.pages.dev/flooring-boxes) | A worked room and a carton of eight | A breakdown of cutting loss, spare planks and whole-carton rounding |
| [Two shops quoted different box sizes](https://planktally.pages.dev/compare-flooring) | One room, two carton labels and each product’s limits | Effective square-foot price, cost of each rounded order and both cut diagrams |
| [I have leftover planks and several rooms](https://planktally.pages.dev/multi-room-flooring) | Up to eight separate rooms, one product, boxes and loose boards on hand | A combined order, spending before tax and one cut list per room |

## Inspect the 10% extra flooring rule

The [allowance comparison](https://planktally.pages.dev/flooring-boxes#ten-percent) includes a [CSV with 325 simulated room sizes](https://planktally.pages.dev/assets/allowance.csv). Every rectangle has sides from 8 to 20 ft in half-foot increments. Each size appears once with the longer wall first. Each row uses the same 48 × 7½ in plank, 8 pieces per carton, ¼ in gap, 8 in minimum end and joint offset and zero kerf.

For a 10 × 9 ft room, multiply 90 ft² by 1.10, divide by 20 ft² per carton and round up. That gives five cartons, or 40 planks. The initial plan uses 40 along the longer wall and 38 in the other direction. The two remaining planks cover a 5% reserve on 38. The results describe the modeled layouts only. They do not estimate the frequency of excess stock on real projects.

| CSV field | Interpretation |
| --- | --- |
| `area_plus_ten_boxes` | Gross area plus 10%, rounded up to 20 ft² cartons |
| `along_boards`, `across_boards` | New boards consumed in each initial layout, after credit for usable ends |
| `margin_boards` | Purchased boards minus the smaller of the two cut counts. Negative means both plans need more stock. |
| `required_five_percent` | Additional boards for 5% of the smaller count, rounded up |

## Check a second room against stock on hand

Open the [multi-room order](https://planktally.pages.dev/multi-room-flooring). The example has two rooms, 15 × 11 ft and 10 × 9 ft. The two layouts take 71 and 40 planks. With 5% repair stock the combined target rounds up to 117 planks. At eight per carton, buying separately would take 16 cartons and buying together takes 15.

The example starts with one complete carton and five loose planks. Subtracting these 13 boards leaves 104 to buy. The result is **13 cartons at $46.20 each, or $600.60**. Set the loose count to four to check the boundary case. One fewer board takes the order to 14 cartons and $646.80.

Only count undamaged full boards of the same product. Offcuts stay within the room that produced them. Each room starts its own rows, so this calculation does not model a continuous floor through a doorway. Room sizes default to feet and plank dimensions to inches. Explicit units such as `3.2 m` or `190.5 mm` work in either place. The room links contain the room and product settings. They omit the rest of the order.

## From a tape measure to a carton estimate

If a room is measured in feet and a carton is labelled in millimetres, [measure.mjs](measure.mjs) can check the measurements offline. It reads one JSON record from standard input and prints JSON. It has no dependencies beyond Node.js 20 or newer. It makes no network requests and does not open the link it produces.

Save [room.json](room.json) beside the script and edit it for your product. In PowerShell run `Get-Content -Raw room.json | node measure.mjs`. In a POSIX shell run `node measure.mjs < room.json`.

| Fields | What to enter |
| --- | --- |
| `length`, `width` | Wall to wall. Boards run along length. Use a unit on each measurement, such as `14 ft 8 5/8 in`, `7-1/2 in`, `12.5 ft`, `4.6 m`, `320 cm` or `182 mm`. |
| `pl`, `pw` | Effective plank length and face width, excluding any projecting tongue. |
| `gap`, `min`, `offset`, `kerf` | Gap at each wall, shortest allowed end, minimum joint offset and material removed per crosscut. Use the product instructions and your cutting method. |
| `pack`, `extra`, `price` | Whole planks per carton, extra stock percentage and optional dollars per carton. These fields take numbers. Zero price means no quote. |

The supplied example yields 4,559.3 × 3,340.1 mm of clear floor, 18 rows and two 146.05 mm edges. Each carton covers 20 ft². The 163.9184 ft² floor needs at least 66 plank faces. Adding 5% gives 70 planks and rounds to **9 boxes, $415.80**. That minimum assumes every scrap can be used.

The returned `planner` link carries the inputs in millimetres, rounded to a micrometre. [Check the full cut plan](https://planktally.pages.dev/#u=mm&dir=l&mix=0&length=4572&width=3352.8&pl=1219.2&pw=190.5&gap=6.35&min=203.2&offset=203.2&kerf=0&pack=8&extra=5&price=46.2) to see where the extra carton comes from. After usable ends are carried forward, this layout consumes 71 planks. With the same 5% allowance it calls for 75 planks, or **10 boxes, $462**. Check the resulting rows against the product sheet before buying. The offline calculation alone cannot determine whether a stagger works. A shared link includes your measurements and price.

## Compare two prices without a browser

[examples.json](examples.json) includes both input sets, field definitions, links and all 35 rows of the two cut lists. The data uses hypothetical prices and has no account-specific configuration. Read each row as starter + middle count × plank length + end. A non-null source row indicates a single saved end used for that starter.

For the same 15 × 11 ft room, eight 7.5 × 48 in boards at $46.20 a box work out to $2.31/ft². Ten 8 × 48 in boards at $58.93 a box are about $2.21/ft². With 5% spare, the first order is $462.00 and the second is $471.44. Change spare stock to 4% in the [comparison tool](https://planktally.pages.dev/compare-flooring) to see the second order fall to seven boxes and $412.51.

## Reproduce a plan

[Load this room and its limits](https://planktally.pages.dev/#u=in&dir=l&mix=0&length=180&width=132&pl=48&pw=7.5&gap=0.25&min=8&offset=8&kerf=0&pack=8&extra=5&price=0). The example is in inches. The product limits are examples. Check the installation sheet for your own flooring.

```json
{
  "room_inches": [180, 132],
  "plank_inches": [48, 7.5],
  "gap_per_wall_inches": 0.25,
  "minimum_end_inches": 8,
  "minimum_joint_offset_inches": 8,
  "kerf_inches": 0,
  "planks_per_box": 8,
  "additional_stock_percent": 5,
  "expected_lengthwise": {
    "clear_inches": [179.5, 131.5],
    "rows": 18,
    "edge_width_inches": 5.75,
    "boards_used": 71,
    "reused_starters": 9,
    "boxes": 10
  }
}
```

The first row uses a 48-inch starter, two full planks in the middle and a 35.5-inch end. The remaining 12.5 inches from that end can supply the 11.5-inch starter on row 3. Keep the usable lock by crosscutting before ripping the border row. If the offcut is too narrow or has the wrong profile, use a fresh piece.

Check the row count independently. The clear width of 131.5 inches needs 18 rows at 7.5 inches per row. Sixteen interior rows cover 120 inches, leaving 11.5 inches to divide between the edges. For the order, 71 × 1.05 rounds up to 75 boards, so 10 boxes of eight leave 9 intact extras. Switching to widthwise uses 70 boards and still takes 10 boxes. Remix can change the cut sequence and count.

## Limits and privacy

- The drawing covers one rectangle with straight, identical planks. It excludes doorways, transitions, obstacles, diagonal patterns, variable lengths and out-of-square walls. Confirm dimensions and fit on site.
- Candidate cuts are sampled. The search can miss a solution or use more boards than another plan. Near-H and stair warnings describe visual repetition. Installation requirements come from the product manufacturer.
- Calculation runs in the browser. A copied plan link contains the inputs and optional price in its URL fragment. Anyone who receives the link can read them. [Privacy and advertising](https://planktally.pages.dev/privacy) describes hosting and advertising services.
- For readers and agents, [the plain-text site index](https://planktally.pages.dev/llms.txt) lists the canonical pages and example. Interactive calculations need JavaScript. The example above is readable without executing any script.

This repository is the public usage guide for [PlankTally](https://planktally.pages.dev/).
