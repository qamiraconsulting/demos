// Company details, services, projects, team, hours and FAQs live here. After a change, run: node source/build.mjs
var VARRICK = {
  phone: "(03) 5550 0186", tel: "+61355500186", whatsapp: "(03) 5550 0186", email: "quotes@varricksteel.example", careers: "careers@varricksteel.example",
  street: "18 Gantry Lane", suburb: "Dandenong South VIC 3175",
  // 0 = Sunday. Opening and closing time in 24-hour numbers.
  hours: { 0: null, 1: [6.5, 16.5], 2: [6.5, 16.5], 3: [6.5, 16.5], 4: [6.5, 16.5], 5: [6.5, 15], 6: [7, 11] },
  closedDates: ["01-01", "01-26", "04-25", "12-25", "12-26"],
  quoteDays: 2,

  services: [
    { id: "structural", name: "Structural steel", img: "blueframe", alt: "Blue painted steel columns and roof beams on a building site",
      short: "Beams, columns, trusses and portal frames, drilled and marked so they bolt together on site.",
      long: "We turn your engineer's drawings into shop drawings, then cut, drill, weld and paint each piece. Every part carries a mark that matches the site plan.",
      spec: { "Materials": "Grade 300 and 350 steel sections and plate", "Thickness": "5 mm to 80 mm plate", "Largest piece": "18 m long, 10 tonnes", "Finishes": "Primed, painted, galvanised or bare", "Usual time": "4 to 8 weeks from approved drawings" } },
    { id: "cutting", name: "Laser and plasma cutting", img: "laser", alt: "Cutting head moving over steel plate with sparks",
      short: "Plate and sheet cut to your file, with holes, slots and part marks done in the same pass.",
      long: "Send a DXF or DWG and we nest your parts to waste less plate. We can fold, tap and deburr them too, so they arrive ready to use.",
      spec: { "Materials": "Mild steel, stainless steel and aluminium", "Thickness": "Laser to 20 mm, plasma to 50 mm", "Largest piece": "4 m x 2 m laser, 12 m x 3 m plasma", "Finishes": "Deburred, folded, tapped or powder coated", "Usual time": "3 to 7 working days" } },
    { id: "stairs", name: "Stairs and handrails", img: "blackstair", alt: "Black steel stairs and handrails beside a timber deck",
      short: "Straight, landing and spiral stairs, with rails and balustrades to match.",
      long: "We measure on site, draw the stair for your approval and trial-fit it in the workshop. You see it standing before it leaves us.",
      spec: { "Materials": "Mild steel, stainless steel, grating and checker plate", "Thickness": "3 mm to 16 mm", "Largest piece": "Flights up to 12 m, joined on site beyond that", "Finishes": "Galvanised, powder coated, painted or brushed", "Usual time": "3 to 6 weeks from approved drawings" } },
    { id: "platforms", name: "Platforms and walkways", img: "grating", alt: "Steel grating walkway with handrails under a blue sky",
      short: "Safe access around plant, tanks and rooftops, with grating, kick plates and gates.",
      long: "Bolted sections keep site time short and let you move or extend the platform later. We can install outside your production hours.",
      spec: { "Materials": "Steel or aluminium frames, steel or fibreglass grating", "Thickness": "25 mm to 50 mm grating", "Largest piece": "Bolted modules up to 12 m x 3 m", "Finishes": "Galvanised as standard, painted on request", "Usual time": "3 to 6 weeks from approved drawings" } },
    { id: "tanks", name: "Tanks and pipework", img: "tank", alt: "Polished stainless steel tank and pipes in a processing plant",
      short: "Tanks, hoppers, silos and pipe spools for water, food and bulk materials.",
      long: "Plate is rolled and welded in-house, then leak tested before delivery. Food-contact work is done in a separate stainless bay.",
      spec: { "Materials": "Mild steel, 304 and 316 stainless steel", "Thickness": "3 mm to 20 mm", "Largest piece": "3.6 m diameter, 12 m long", "Finishes": "Polished, pickled, lined or painted", "Usual time": "5 to 9 weeks from approved drawings" } },
    { id: "repairs", name: "Repairs and site welding", img: "bench", alt: "Welder working at a steel bench",
      short: "Cracked, bent or worn steel repaired in the workshop or at your site.",
      long: "Send a photo and we tell you whether it is worth repairing. For breakdowns we can send a welder and a service truck across Melbourne.",
      spec: { "Materials": "Mild steel, stainless steel, wear plate and aluminium", "Thickness": "1.6 mm and up", "Largest piece": "Any size on site", "Finishes": "Touched up to match what is there", "Usual time": "Same week for most breakdowns" } }
  ],

  industries: [
    ["Commercial building", "Frames, canopies, lift shafts and feature stairs"],
    ["Warehousing and logistics", "Portal frames, mezzanines, dock edges and bollards"],
    ["Food and drink", "Stainless tanks, washdown platforms and pipework"],
    ["Mining and quarrying", "Chutes, wear liners, walkways and conveyor frames"],
    ["Water and utilities", "Pipe spools, access covers and pump station steel"],
    ["Schools and councils", "Footbridges, shade frames, ramps and handrails"]
  ],

  projects: [
    { id: "harbour", name: "Harbour Street access stair", type: "stairs", img: "stair", img2: "grind", alt: "White steel stair casting a shadow on a white wall", line: "Galvanised and painted, with a mid landing", client: "Office building owner", weight: "6.2 tonnes", finish: "Galvanised, then painted white", time: "5 weeks", year: "2026", story: "The old stair had to stay open until the new one was ready. We made the new flights in three pieces and swapped them over one weekend." },
    { id: "calder", name: "Calder Road roof canopy", type: "structural", img: "frame", img2: "cutter", alt: "Dark steel roof canopy with louvres", line: "Bolted frame with fixed steel louvres", client: "Commercial builder", weight: "38 tonnes", finish: "Painted charcoal", time: "9 weeks", year: "2026", story: "Each louvre sits at the same angle along a sloping roof edge. We set the brackets in a jig, so the installers had nothing to adjust at height." },
    { id: "foundry", name: "Foundry Lane warehouse frame", type: "structural", img: "redframe", img2: "lift", alt: "Red primed steel columns against a blue sky", line: "Portal frame in red primer", client: "Logistics company", weight: "142 tonnes", finish: "Red oxide primer", time: "11 weeks", year: "2025", story: "Deliveries were loaded in the order the crane needed them. The frame went up in nine working days." },
    { id: "lookout", name: "Lookout spiral stair", type: "stairs", img: "spiral", img2: "spark", alt: "Spiral steel stair around a tall column", line: "Four turns around a single column", client: "Regional council", weight: "9.4 tonnes", finish: "Galvanised", time: "8 weeks", year: "2025", story: "The treads are all the same part, cut on the laser and welded in a turning jig. The stair was test-built on its side in our workshop." },
    { id: "link", name: "Millpond enclosed link bridge", type: "platforms", img: "link", img2: "saw", alt: "Enclosed steel truss link bridge", line: "34 metre truss between two buildings", client: "Food manufacturer", weight: "57 tonnes", finish: "Painted pale green", time: "14 weeks", year: "2025", story: "The bridge crosses a working truck yard, so it was lifted in as one piece on a Sunday morning." },
    { id: "silos", name: "Eastfield grain silos", type: "tanks", img: "silos", img2: "pipe", alt: "Row of tall metal silos with top guardrails", line: "Seven silos with top access rails", client: "Grain co-operative", weight: "88 tonnes", finish: "Bare aluminium", time: "16 weeks", year: "2024", story: "We rolled the shells in sections, then fitted the ladders and guardrails on the ground to cut down work at height." },
    { id: "roofdeck", name: "Tarn Creek plant platforms", type: "platforms", img: "plant", img2: "perf", alt: "Raised steel platforms above a metal roof", line: "Rooftop access to plant equipment", client: "Processing plant", weight: "21 tonnes", finish: "Galvanised", time: "7 weeks", year: "2024", story: "The platforms stand clear of the roof sheets, so the roof can be replaced one day without taking them down." },
    { id: "hall", name: "Wattle Park sports hall roof", type: "structural", img: "hall", img2: "workshop", alt: "Curved steel roof frame seen from below", line: "Curved rafters with a clear span", client: "School", weight: "46 tonnes", finish: "Galvanised", time: "10 weeks", year: "2024", story: "The curved rafters came in two halves and were bolted at the top. Installation was timed for the school holidays." }
  ],

  comments: [
    ["The stair went in over one weekend. Not one hole had to be drilled again.", "Building manager", "Harbour Street"],
    ["They found a clash in our drawings before any steel was cut. That call saved us two weeks.", "Site manager", "Calder Road"],
    ["Every bundle was marked and loaded in the order we needed it.", "Project lead", "Foundry Lane"]
  ],

  process: [
    ["Quote", "Send a drawing, sketch or photo. You get a fixed price for most jobs in 2 working days."],
    ["Draw", "We make shop drawings and check them against the site. Nothing is cut until you approve them."],
    ["Cut", "Sections and plate are cut, drilled and marked from the approved file."],
    ["Weld", "Our welders build each piece, then check the size and every weld."],
    ["Finish", "Steel is blasted, then primed, painted or sent for galvanising."],
    ["Fit", "We deliver in the order you need it, and our crew can install it."]
  ],

  machines: [
    ["Fibre laser", "4 m x 2 m bed", "Mild steel to 20 mm"],
    ["Plasma table", "12 m x 3 m bed", "Plate to 50 mm"],
    ["Beam saw and drill line", "18 m infeed", "Sections to 1,000 mm deep"],
    ["Press brake", "4 m wide", "220 tonnes"],
    ["Plate rolls", "2.5 m wide", "Plate to 20 mm"],
    ["Welding bays", "14 bays", "MIG, TIG and stick"],
    ["Overhead cranes", "Two, 7 m under hook", "10 tonnes each"],
    ["Blast and paint booth", "15 m long", "Dust and fume extraction"]
  ],

  standards: [
    ["AS/NZS 5131", "Making and installing structural steel"],
    ["AS/NZS 1554.1", "Welding steel structures"],
    ["AS 4100", "Design rules our engineers check against"],
    ["AS 1657", "Stairs, ladders, platforms and walkways"],
    ["AS/NZS 4680", "Hot-dip galvanising"]
  ],

  safety: [
    ["Before work starts", "Every site job has a written lift plan and a named person in charge."],
    ["In the workshop", "Welding fume is drawn off at each bay, and walkways are kept apart from forklifts."],
    ["Work at height", "We bolt rails and ladders on at ground level wherever the design allows."]
  ],

  team: [
    { id: "claire", name: "Claire Donnelly", role: "Operations manager", bio: "Plans the workshop week and tells you early if a date is at risk." },
    { id: "ray", name: "Ray Fernando", role: "Workshop foreman", bio: "Runs the floor and checks each job before it is loaded." },
    { id: "nadia", name: "Nadia Rahim", role: "Estimator", bio: "Reads your drawings, asks the right questions and prices the job." },
    { id: "joseph", name: "Joseph Adeyemi", role: "Site supervisor", bio: "Leads the install crew and keeps your site tidy." }
  ],

  jobs: [
    ["Boilermaker", "Full time, day shift", "You read shop drawings, set out and weld structural work. A trade certificate and a current forklift licence help."],
    ["Steel detailer", "Full time, flexible hours", "You turn engineer's drawings into shop drawings and cutting files, and talk to our clients about the details."],
    ["Fabrication apprentice", "Four-year apprenticeship", "You learn cutting, welding and fitting with a senior tradesperson beside you. No experience needed."]
  ],

  faqs: [
    ["What do you need from me for a quote?", "A drawing with sizes is best. A sketch or photo with rough measurements is enough to start, and we will ask for anything missing."],
    ["Do you take small jobs?", "Yes. We cut single brackets and we build 400 tonne frames. Small jobs can usually be collected from the workshop."],
    ["Can you help if I have no drawings?", "Yes. We can measure on site and draw it for you. For structural work we can bring in an engineer."],
    ["Which files can you open?", "PDF, DWG, DXF, STEP and IFC. Clear photos in JPG or PNG are fine too."],
    ["Do you deliver and install?", "We deliver across Victoria and install with our own crew. For other states we arrange freight."],
    ["Painted or galvanised: which is better?", "Galvanising lasts longest outdoors. Paint gives you colour and suits indoor steel. You can have both."],
    ["How do payments work?", "Most jobs are 30% with your order and the rest on delivery. Larger jobs are billed in stages."]
  ],

  // Steel sizes for the weight calculator: [name, kg per metre]. Tubes, angles and flat bar are worked out from their sizes.
  sections: {
    beam: { label: "I-beam", one: "beam", many: "beams", sizes: [["150UB14.0", 14], ["180UB18.1", 18.1], ["200UB25.4", 25.4], ["250UB31.4", 31.4], ["310UB40.4", 40.4], ["360UB50.7", 50.7], ["410UB59.7", 59.7], ["460UB74.6", 74.6], ["530UB92.4", 92.4], ["610UB125", 125]], start: 2 },
    channel: { label: "Channel", one: "channel", many: "channels", sizes: [["75 PFC", 5.92], ["100 PFC", 8.33], ["125 PFC", 11.9], ["150 PFC", 17.7], ["180 PFC", 20.9], ["200 PFC", 22.9], ["230 PFC", 25.1], ["250 PFC", 35.5], ["300 PFC", 40.1], ["380 PFC", 55.2]], start: 3 },
    angle: { label: "Angle", one: "angle", many: "angles", dims: [[50, 5], [65, 6], [75, 6], [75, 8], [100, 8], [100, 10], [125, 10], [150, 12]], start: 2 },
    square: { label: "Square tube", one: "tube", many: "tubes", dims: [[40, 3], [50, 3], [65, 4], [75, 4], [89, 5], [100, 5], [125, 6], [150, 6]], start: 5 },
    round: { label: "Round tube", one: "tube", many: "tubes", dims: [[33.7, 3.2], [48.3, 3.2], [60.3, 3.6], [76.1, 3.6], [88.9, 4], [114.3, 4.5], [165.1, 5], [219.1, 6.4]], start: 4 },
    flat: { label: "Flat bar", one: "bar", many: "bars", dims: [[25, 5], [50, 6], [75, 10], [100, 10], [100, 12], [150, 12], [200, 16], [300, 20]], start: 3 }
  }
};
if (typeof module !== "undefined") module.exports = VARRICK;
