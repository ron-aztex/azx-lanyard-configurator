/*
 * Catalogue for the lanyard configurator. Add options here; the UI reads from it.
 * Materials, widths, lengths, colours and designs are wired up so far.
 * Imprint and hardware come in later steps.
 */
window.LANYARD_CONFIG = {
  steps: ["Material", "Width & length", "Colour & design", "Imprint", "Safety breakaway", "Fittings", "Detachable buckle", "Hook & attachment", "Badge holder & add-ons", "Quantity & quote"],

  materials: [
    {
      id: "silkscreen-flat",
      name: "Silkscreen on Flat Polyester",
      short: "Silkscreen",
      blurb: "Ribbed flat polyester with screen-printed spot colours. Our most popular, budget-friendly option.",
      swatch: "assets/materials/silkscreen-on-flat.jpg",
      texture: "flat",
      imprintNote: "Printed in solid spot colours (PMS matched).",
      fullColourLogo: false,
    },
    {
      id: "woven-polyester",
      name: "Coarse Woven on Polyester",
      short: "Woven",
      blurb: "Your design is woven into the fabric. Premium feel that never fades or peels.",
      swatch: "assets/materials/coarse-woven-on-polyester.jpg",
      texture: "woven",
      imprintNote: "Woven thread colours. Best for bold text and simple logos.",
      fullColourLogo: false,
    },
    {
      id: "dye-sub-satin",
      name: "Digital Sublimation on Thick Satin",
      short: "Dye-sub satin",
      blurb: "Full-colour, edge-to-edge printing on smooth satin. Gradients, photos and detailed logos.",
      swatch: "assets/materials/digital-sublimation-on-thick-satin.jpg",
      texture: "satin",
      badge: "Full-colour designs",
      designs: true,
      imprintNote: "Full colour. Logos print exactly as uploaded.",
      fullColourLogo: true,
    },
  ],

  // Safety breakaways (Safety breakaway step). box = the image's
  // [width, height, visible left, top, right, bottom], in pixels, used to place the part on the preview
  breakaways: [
    { id: "none",     code: "",             name: "No breakaway" },
    { id: "xba",      code: "XBA",          name: "Breakaway 2",            img: "assets/attachments/xba-breakaway-2.png", box: [301, 109, 66, 0, 235, 75] },
    { id: "xba2p",    code: "XBA2P",        name: "Breakaway 2P",           img: "assets/attachments/xba2p-breakaway-2p.png", box: [301, 108, 74, 0, 227, 74] },
    { id: "xbasew",   code: "XBASEW",       name: "Breakaway clip, black",  img: "assets/attachments/xbasew-breakaway-clip.png", box: [301, 109, 75, 0, 226, 76] },
    { id: "xbasew-w", code: "XBASEW White", name: "Breakaway clip, white",  img: "assets/attachments/xbasew-white-breakaway-clip.png", box: [301, 109, 78, 2, 223, 75] },
    { id: "xvel",     code: "XVEL",         name: "Velcro-style breakaway", img: "assets/attachments/xvel-breakaway.png", box: [301, 127, 88, 0, 213, 93] },
    { id: "cyl",      code: "CYL-BA",       name: "Cylindrical breakaway",  img: "assets/attachments/cylindrical-breakaway.png", box: [301, 91, 55, 1, 246, 59] },
  ],

  // Fittings step. box = the image's [width, height, visible left, top, right, bottom] in pixels.
  // End finish: a crimp is drawn over the bottom of the strap, the hook hangs from it.
  endFinishes: [
    { id: "sewn",        code: "",            name: "Sewn (standard)" },
    { id: "crimp-l",     code: "CRIMP-L",     name: "Crimp, silver, large", img: "assets/attachments/crimped-large.png", box: [301, 197, 112, 0, 190, 162] },
    { id: "crimp-s",     code: "CRIMP-S",     name: "Crimp, silver, small", img: "assets/attachments/crimped-small.png", box: [301, 162, 121, 0, 179, 129] },
    { id: "crimp-blk-l", code: "CRIMP-BLK-L", name: "Crimp, black, large",  img: "assets/attachments/crimped-blk-large.png", box: [300, 194, 112, 3, 188, 161] },
    { id: "crimp-blk-s", code: "CRIMP-BLK-S", name: "Crimp, black, small",  img: "assets/attachments/crimped-blk-small.png", box: [301, 160, 122, 0, 179, 128] },
  ],
  // Slider or bead: slides on both strands just above where they join (adjusts the drop).
  adjusters: [
    { id: "none",        code: "",         name: "None" },
    { id: "slider",      code: "SLIDER",   name: "Slider",      img: "assets/attachments/slider.png", box: [301, 89, 93, 0, 207, 55] },
    { id: "bead-black",  code: "BEAD-BLK", name: "Black bead",  img: "assets/attachments/black-bead.png", box: [301, 98, 105, 0, 196, 64] },
    { id: "bead-silver", code: "BEAD-SLV", name: "Silver bead", img: "assets/attachments/silver-bead.png", box: [300, 99, 104, 0, 196, 65] },
  ],

  // Detachable buckle step: splits the strap so the bottom half (and badge) unclips.
  // box = [width, height, visible left, top, right, bottom, strap loop left, strap loop right] in pixels.
  buckles: [
    { id: "none",   code: "",           name: "No detachable buckle" },
    { id: "xbuc",   code: "XBUC",       name: "Detachable buckle, black", img: "assets/attachments/xbuc-detachable-buckle.png",       box: [301, 237, 114, 1, 187, 203, 119, 180] },
    { id: "xbuc-w", code: "XBUC White", name: "Detachable buckle, white", img: "assets/attachments/xbuc-white-detachable-buckle.png", box: [300, 243, 112, 1, 189, 209, 117, 182] },
    { id: "usb",    code: "USB",        name: "USB detachable buckle",    img: "assets/attachments/usb-detachable-buckle.png",        box: [301, 237, 113, 1, 188, 204, 118, 181] },
  ],

  // Hook & attachment step: options grouped by type. includesBuckle = the hook has its own detachable buckle.
  // grip: "hook" = item hangs through a slot; "clip" = item is clipped onto the badge edge.
  attachmentGroups: [
    {
      id: "jhook", name: "J-hooks", grip: "hook",
      items: [
        { id: "yjh",       code: "YJH",          name: "J-hook",                     img: "assets/attachments/yjh-j-hook.png", box: [301, 274, 107, 1, 199, 239, 111, 193] },
        { id: "yjh-ph",    code: "YJH-PH",       name: "J-hook pinhole",             img: "assets/attachments/yjh-pinholes-j-hook-pinhole.png", box: [301, 269, 108, 0, 194, 236, 121, 180] },
        { id: "yjhblk",    code: "YJHBLK",       name: "J-hook, black",              img: "assets/attachments/yjhblk-j-hook-black.png", box: [300, 282, 115, 1, 188, 249, 123, 179] },
        { id: "yjhec",     code: "YJHEC",        name: "J-hook eagle claw",          img: "assets/attachments/yjhec-j-hook-eagle-claw.png", box: [301, 217, 101, 0, 203, 183, 112, 190] },
        { id: "yjheu",     code: "YJHEU",        name: "J-hook Euro",                img: "assets/attachments/yjheu-j-hook-euro.png", box: [301, 196, 112, 0, 190, 163, 137, 171] },
        { id: "yjhns",     code: "YJHNS",        name: "J-hook non-swivel",          img: "assets/attachments/yjhns-j-hook-non-swivel.png", box: [301, 265, 107, 0, 197, 232, 133, 167] },
        { id: "yjhns-gun", code: "YJHNS GUN",    name: "J-hook non-swivel, gunmetal", img: "assets/attachments/yjhns-gun-j-hook-non-swivel-gun-metal.png", box: [301, 215, 105, 2, 198, 182, 132, 168] },
        { id: "yjhnsblk",  code: "YJHNSBLK",     name: "J-hook non-swivel, black",   img: "assets/attachments/yjhnsblk-j-hook-non-swivel-black.png", box: [301, 231, 103, 1, 198, 197, 134, 169] },
      ],
    },
    {
      id: "bulldog", name: "Bulldog clips", grip: "clip",
      items: [
        { id: "ybd",          code: "YBD",           name: "Swivel bulldog",                 img: "assets/attachments/ybd-swivel-bulldog.png", box: [301, 265, 103, 2, 197, 232, 108, 190] },
        { id: "ybd-ph",       code: "YBD-PH",        name: "Swivel bulldog pinhole",         img: "assets/attachments/ybd-swivel-bulldog-pinhole.png", box: [301, 259, 106, 1, 194, 225, 118, 181] },
        { id: "ybdblk",       code: "YBDBLK",        name: "Swivel bulldog, black",          img: "assets/attachments/ybdblk-swivel-bulldog-black.png", box: [301, 261, 104, 1, 193, 221, 117, 180] },
        { id: "ybdns",        code: "YBDNS",         name: "Non-swivel bulldog",             img: "assets/attachments/ybdns-non-swivel-bulldog.png", box: [301, 216, 109, 1, 192, 182, 133, 161] },
        { id: "ybdns-cir",    code: "YBDNS-CIR",     name: "Non-swivel bulldog, round",      img: "assets/attachments/ybdns-cir-bulldog-non-swivel.png", box: [301, 229, 113, 1, 190, 195, 136, 164] },
        { id: "ybdns-cir-blk", code: "YBDNS-CIR-BLK", name: "Non-swivel bulldog, round black", img: "assets/attachments/ybdns-cir-blk-bulldog-non-swivel-black.png", box: [300, 230, 113, 2, 187, 197, 135, 165] },
        { id: "ybdnsa-dr-blk", code: "YBDNSA-DR",    name: "Bulldog with D-ring, black",     img: "assets/attachments/ybdnsa-dr-d-ring-black.png", box: [301, 192, 98, 0, 200, 161, 105, 191] },
        { id: "ybdnsa-dr-slv", code: "YBDNSA-DR",    name: "Bulldog with D-ring, silver",    img: "assets/attachments/ybdnsa-dr-d-ring-silver.png", box: [301, 194, 99, 0, 202, 160, 106, 191] },
        { id: "ybdnsna-blk",  code: "YBDNSNA-BLACK", name: "Non-swivel bulldog, black",      img: "assets/attachments/ybdnsna-black-non-swivel-bulldog-black.png", box: [301, 202, 117, 2, 188, 168, 133, 166] },
        { id: "ybdnsna-nic",  code: "YBDNSNA-NIC",   name: "Non-swivel bulldog, nickel",     img: "assets/attachments/ybdnsna-nic-non-swivel-bulldog.png", box: [301, 215, 111, 1, 194, 181, 135, 161] },
        { id: "ybdsc",        code: "YBDSC",         name: "Bulldog snap clip with key ring", img: "assets/attachments/ybdsc-with-keyring-bulldog-snapclip.png", box: [301, 262, 110, 2, 191, 227, 134, 166] },
        { id: "ybdsc-2",      code: "YBDSC",         name: "Bulldog snap clip with key ring (alt.)", img: "assets/attachments/ybdsc-with-keyring-bulldog-snapclip-1.png", box: [301, 259, 110, 2, 191, 225, 133, 167] },
      ],
    },
    {
      id: "lobster", name: "Lobster claws", grip: "hook",
      items: [
        { id: "yds",    code: "YDS",    name: "Deluxe lobster claw",        img: "assets/attachments/yds-deluxe-lobster.png", box: [301, 205, 100, 1, 201, 171, 112, 188] },
        { id: "ydsblk", code: "YDSBLK", name: "Deluxe lobster claw, black", img: "assets/attachments/ydsblk-deluxe-lobster-black.png", box: [301, 203, 103, 2, 194, 170, 112, 183] },
      ],
    },
    {
      id: "combo", name: "Buckle combos", grip: "hook", includesBuckle: true,
      items: [
        { id: "ymda",      code: "YMDA",       name: "Detachable buckle + J-hook",          img: "assets/attachments/ymda-j-hook-detachable-buckle.png", box: [301, 311, 119, 0, 182, 277, 120, 179] },
        { id: "ymdb",      code: "YMDB",       name: "Detachable buckle + ring",            img: "assets/attachments/ymdb-detachable-buckle.png", box: [301, 311, 112, 0, 189, 277, 119, 180] },
        { id: "ymdbblk",   code: "YMDBBLK",    name: "Detachable buckle + split ring",      img: "assets/attachments/ymdbblk-split-ring-detachable-buckle.png", box: [301, 311, 111, 0, 192, 278, 122, 179] },
        { id: "ymdc",      code: "YMDC",       name: "Detachable buckle + bulldog",         img: "assets/attachments/ymdc-bulldog-detachable-buckle.png", box: [301, 312, 110, 0, 183, 276, 123, 179], grip: "clip" },
        { id: "ymdd",      code: "YMDD",       name: "Detachable buckle + ID holder clip",  img: "assets/attachments/ymdd-id-holder-detachable-buckle.png", box: [301, 305, 114, 2, 188, 271, 119, 179], grip: "clip" },
        { id: "ymde",      code: "YMDE",       name: "Detachable buckle + holder X",        img: "assets/attachments/ymde-holder-x-detachable-buckle.png", box: [301, 301, 110, 0, 192, 267, 118, 180] },
        { id: "ymdj-blk",  code: "YMDJ BLCK",  name: "Detachable buckle + metal hook, black",    img: "assets/attachments/ymdj-blck-black-metal-hook-detachable-buckle.png", box: [301, 322, 122, 0, 178, 296, 130, 169] },
        { id: "ymdj-gun",  code: "YMDJ GUNM",  name: "Detachable buckle + metal hook, gunmetal", img: "assets/attachments/ymdj-gunm-1-gun-metal-hook-detachable-buckle.png", box: [301, 324, 120, 1, 176, 288, 131, 166] },
        { id: "ymdj-nckl", code: "YMDJ NCKL",  name: "Detachable buckle + metal hook, nickel",   img: "assets/attachments/ymdj-nckl-metal-hook-detachable-buckle.png", box: [300, 316, 122, 1, 177, 289, 131, 167] },
      ],
    },
    {
      id: "rings", name: "Rings", grip: "hook",
      items: [
        { id: "ysr",     code: "YSR",     name: "Split key ring",        img: "assets/attachments/ysr-key-ring.png", box: [301, 156, 90, 0, 212, 122, 129, 172] },
        { id: "ysrblk",  code: "YSRBLK",  name: "Split key ring, black", img: "assets/attachments/ysrblk-key-ring-black.png", box: [301, 157, 90, 1, 211, 123, 128, 167] },
        { id: "yoring",  code: "YORING",  name: "O-ring holder",         img: "assets/attachments/yoring.png", box: [301, 230, 99, 0, 202, 196, 106, 194] },
        { id: "rubber-o", code: "R-ORING", name: "Rubber O-ring",        img: "assets/attachments/rubber-o-ring.png", box: [300, 154, 90, 0, 210, 120, 129, 169] },
        { id: "d-ring",  code: "D-RING",  name: "D-ring",                img: "assets/attachments/d-ring.png", box: [301, 127, 84, 0, 218, 94, 101, 201] },
      ],
    },
    {
      id: "plastic", name: "Plastic hooks & clips", grip: "hook",
      items: [
        { id: "yjhpla",   code: "YJHPLA",  name: "Plastic snap hook",       img: "assets/attachments/yjhpla-snaphook-plastic.png", box: [301, 208, 91, 0, 207, 175, 108, 189] },
        { id: "xbh",      code: "XBH",     name: "Sport-style hook",        img: "assets/attachments/xbh-sport-style.png", box: [301, 205, 106, 0, 196, 171, 123, 178] },
        { id: "swivel-buckle", code: "SWB", name: "Swivel buckle",          img: "assets/attachments/swivel-buckle.png", box: [301, 212, 110, 0, 192, 178, 110, 191] },
        { id: "pla-am",   code: "PLA-AM",  name: "Plastic clip",            img: "assets/attachments/plastic-clip-for-pla-am.png", box: [300, 196, 103, 2, 197, 163, 103, 196], grip: "clip" },
        { id: "pvcsc",    code: "PVCSC",   name: "PVC snap clip",           img: "assets/attachments/pvcsc-pvc-snapclip.png", box: [301, 259, 110, 2, 191, 225, 133, 167], grip: "clip" },
        { id: "ycell-l",  code: "YCELL-L", name: "Phone loop, large",       img: "assets/attachments/ycell-large.png", box: [301, 318, 108, 0, 194, 284, 108, 192] },
        { id: "ycell-s",  code: "YCELL-S", name: "Phone loop, small",       img: "assets/attachments/ycell-small.png", box: [301, 318, 125, 1, 177, 284, 129, 172] },
      ],
    },
    {
      id: "novelty", name: "Bottle openers", grip: "clip",
      items: [
        { id: "botopnr",     code: "BOTOPNR",     name: "Bottle opener",          img: "assets/attachments/botopnr-bottle-opener.png", box: [301, 174, 112, 0, 190, 140, 116, 183], grip: "hook" },
        { id: "botopnr-clp", code: "BOTOPNR-CLP", name: "Bottle opener with clip", img: "assets/attachments/botopnr-clp-bottle-opener-clip.png", box: [301, 166, 110, 1, 189, 132, 118, 180] },
      ],
    },
  ],

  // Badge holder & add-ons step: hangs from the hook. Options grouped by type.
  // cardMode: where a client's uploaded badge design is drawn.
  //   "under" = behind clear vinyl, "over" = printed on the card itself, omitted = not shown
  addonGroups: [
    {
      id: "badge", name: "Badge holders", cardMode: "under",
      items: [
        { id: "badgeh-333", code: "BADGEH-333", name: "Badge holder, vertical",     img: "assets/addons/badgeh-333.png", box: [300, 300, 98, 0, 203, 166, 99, 201] },
        { id: "badgeh-422", code: "BADGEH-422", name: "Badge holder, slim vertical", img: "assets/addons/badgeh-422.png", box: [300, 300, 105, 0, 196, 166, 120, 181] },
        { id: "badgeh-355", code: "BADGEH-355", name: "Badge holder, horizontal",   img: "assets/addons/badgeh-355.png", box: [300, 300, 84, 0, 216, 114, 121, 177] },
        { id: "badgeh-450", code: "BADGEH-450", name: "Badge holder, large horizontal", img: "assets/addons/badgeh-450.png", box: [300, 300, 69, 0, 232, 147, 116, 184] },
        { id: "badgeh-555", code: "BADGEH-555", name: "Badge holder, wide",         img: "assets/addons/badgeh-555.png", box: [300, 300, 73, 0, 228, 151, 76, 224] },
      ],
    },
    {
      id: "card", name: "Card holders", cardMode: "under",
      items: [
        { id: "card",  code: "CARD",  name: "Rigid card holder, horizontal", img: "assets/addons/card.png", box: [300, 300, 72, 0, 228, 119, 112, 188] },
        { id: "cardp", code: "CARDP", name: "Rigid card holder, vertical",   img: "assets/addons/cardp.png", box: [300, 300, 104, 0, 197, 157, 113, 187] },
      ],
    },
    {
      id: "pass", name: "PVC passes", cardMode: "over",
      items: [
        { id: "pass23gc",    code: "PASS23GC",    name: "Pass 2×3, GC",    img: "assets/addons/pass23gc.png", box: [300, 300, 89, 0, 211, 174, 90, 209] },
        { id: "pass23rp-5",  code: "PASS23RP-5",  name: "Pass 2×3, RP-5",  img: "assets/addons/pass23rp-5.png", box: [300, 300, 107, 0, 194, 122, 108, 192] },
        { id: "pass23rp-10", code: "PASS23RP-10", name: "Pass 2×3, RP-10", img: "assets/addons/pass23rp-10.png", box: [300, 300, 107, 0, 194, 122, 108, 192] },
        { id: "pass34gc",    code: "PASS34GC",    name: "Pass 3×4, GC",    img: "assets/addons/pass34gc.png", box: [300, 300, 89, 0, 211, 139, 90, 209] },
        { id: "pass34rp-5",  code: "PASS34RP-5",  name: "Pass 3×4, RP-5",  img: "assets/addons/pass34rp-5.png", box: [300, 300, 89, 0, 211, 139, 90, 209] },
        { id: "pass34rp-10", code: "PASS34RP-10", name: "Pass 3×4, RP-10", img: "assets/addons/pass34rp-10.png", box: [300, 300, 89, 0, 211, 139, 90, 209] },
        { id: "pass35gc",    code: "PASS35GC",    name: "Pass 3×5, GC",    img: "assets/addons/pass35gc.png", box: [300, 300, 89, 0, 211, 174, 90, 209] },
        { id: "pass35rp-5",  code: "PASS35RP-5",  name: "Pass 3×5, RP-5",  img: "assets/addons/pass35rp-5.png", box: [300, 300, 89, 0, 211, 174, 90, 209] },
        { id: "pass35rp-10", code: "PASS35RP-10", name: "Pass 3×5, RP-10", img: "assets/addons/pass35rp-10.png", box: [300, 300, 89, 0, 211, 174, 90, 209] },
      ],
    },
    {
      id: "event", name: "Event pouches", cardMode: "under",
      items: [
        { id: "grand-prix", code: "GRAND-PRIX", name: "Grand Prix pouch", img: "assets/addons/grand-prix.png", box: [300, 300, 76, 0, 225, 250, 120, 180] },
        { id: "pit-pass",   code: "PIT-PASS",   name: "Pit Pass pouch",   img: "assets/addons/pit-pass.png", box: [300, 300, 76, 0, 225, 291, 77, 224] },
      ],
    },
    {
      id: "clip", name: "Clips",
      items: [
        { id: "gov-clip", code: "GOV-CLIP", name: "Gov clip", img: "assets/addons/gov-clip.png", box: [300, 300, 135, 0, 165, 40, 135, 164] },
      ],
    },
  ],

  widths: [
    { id: "3-8", label: '3/8"', inches: 0.375 },
    { id: "1-2", label: '1/2"', inches: 0.5 },
    { id: "5-8", label: '5/8"', inches: 0.625 },
    { id: "3-4", label: '3/4"', inches: 0.75 },
    { id: "7-8", label: '7/8"', inches: 0.875 },
    { id: "1",   label: '1"',   inches: 1.0 },
  ],

  lengths: [
    { id: "32", label: '32"', inches: 32, note: '16" drop' },
    { id: "36", label: '36"', inches: 36, note: '18" drop, standard' },
    { id: "40", label: '40"', inches: 40, note: '20" drop' },
  ],

  // Background designs. Only offered on materials with `designs: true` (dye-sub).
  designStyles: [
    { id: "solid",         name: "Solid" },
    { id: "gradient",      name: "Gradient" },
    { id: "stripe-centre", name: "Centre stripe" },
    { id: "stripe-edges",  name: "Edge stripes" },
    { id: "dots",          name: "Dots" },
    { id: "chevron",       name: "Chevron" },
    { id: "diagonal",      name: "Diagonal" },
    { id: "checks",        name: "Checks" },
    { id: "photo",         name: "Your image" },
  ],

  colours: [
    { id: "black",   name: "Black",       hex: "#1b1b1d" },
    { id: "white",   name: "White",       hex: "#f4f4f2" },
    { id: "grey",    name: "Grey",        hex: "#8a8d91" },
    { id: "navy",    name: "Navy",        hex: "#1d2a4a" },
    { id: "royal",   name: "Royal Blue",  hex: "#1f4fbf" },
    { id: "sky",     name: "Light Blue",  hex: "#68a8de" },
    { id: "teal",    name: "Teal",        hex: "#0f7c80" },
    { id: "green",   name: "Kelly Green", hex: "#1e7b34" },
    { id: "lime",    name: "Lime",        hex: "#8cc63f" },
    { id: "yellow",  name: "Yellow",      hex: "#f6d32d" },
    { id: "gold",    name: "Gold",        hex: "#c9a227" },
    { id: "orange",  name: "Orange",      hex: "#ef7b1e" },
    { id: "red",     name: "Red",         hex: "#c8102e" },
    { id: "maroon",  name: "Maroon",      hex: "#6d1a2c" },
    { id: "pink",    name: "Pink",        hex: "#e86fa5" },
    { id: "purple",  name: "Purple",      hex: "#5b2a86" },
    { id: "brown",   name: "Brown",       hex: "#5a3b26" },
  ],

  // Imprint fonts. Only "Print on" and the Text fields of the Imprint step are
  // wired up so far; the rest of that step is HTML only.
  fonts: [
    { id: "arial",     name: "Arial",     css: "Arial, Helvetica, sans-serif" },
    { id: "impact",    name: "Impact",    css: "Impact, 'Arial Narrow Bold', sans-serif" },
    { id: "verdana",   name: "Verdana",   css: "Verdana, Geneva, sans-serif" },
    { id: "trebuchet", name: "Trebuchet", css: "'Trebuchet MS', sans-serif" },
    { id: "georgia",   name: "Georgia",   css: "Georgia, 'Times New Roman', serif" },
    { id: "courier",   name: "Courier",   css: "'Courier New', Courier, monospace" },
  ],

  // Quantity & quote step. minQuantity is the lowest order; a material can ask for more below.
  brand: { company: "AZX Sport" },

  // Where quote requests go. Set ONE of these before going live:
  //   endpoint: a URL that accepts a multipart POST (form handler, Zapier, CRM webhook...)
  //   email:    opens the client's email app with the spec filled in (logo can't be attached this way)
  // With both empty the form runs in demo mode and nothing is sent.
  quote: {
    endpoint: "",
    email: "",
    minQuantity: 100,
  },
  minQuantity: {
    // "woven-polyester": 250,
  },

  /*
   * Pricing. Leave enabled false (or any value null) and the quote shows "Quote on request".
   * base[materialId][widthId] = [[minQty, unitPrice], ...]  (ascending quantity breaks)
   * setup[materialId]         = one-off setup / artwork charge
   * secondSide                = extra per-unit cost for printing both sides
   * hardware[optionId]        = extra per-unit cost for any breakaway, finish, adjuster,
   *                             buckle, attachment or add-on id above
   */
  pricing: {
    enabled: false,
    currency: "USD",
    base: {
      // "silkscreen-flat": { "3-4": [[100, null], [250, null], [500, null], [1000, null]] },
    },
    setup: {},
    secondSide: null,
    hardware: {},
  },

  defaults: {
    material: "silkscreen-flat",
    width: "3-4",
    length: "36",
    strapColour: "#1f4fbf",
    designStyle: "solid",
    colour2: "#f6d32d",
  },
};
