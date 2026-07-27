"use client";

import { useMemo, useState } from "react";

type LeakPoint = {
  id: number;
  name: string;
  zone: "Top" | "Front" | "Bottom" | "Rear";
  likelihood: "Common" | "Possible" | "Rare";
  clue: string;
  confirm: string;
};

type RepairProcedure = {
  code: string;
  title: string;
  covers: string;
  difficulty: "Driveway" | "Advanced" | "Major";
  access: string;
  parts: string[];
  steps: string[];
  traps: string;
};

const leakPoints: LeakPoint[] = [
  {
    id: 1,
    name: "Oil-fill cap / neck seal",
    zone: "Top",
    likelihood: "Possible",
    clue: "Wet oil begins around the fill neck and spreads across the cover.",
    confirm: "Clean the neck and cap, then run the engine while watching the first wet edge.",
  },
  {
    id: 2,
    name: "Left valve-cover gasket",
    zone: "Top",
    likelihood: "Common",
    clue: "Oil tracks down the driver-side head or smells on a hot exhaust surface.",
    confirm: "Mirror the rear lower corner; dye often appears there before it reaches the bellhousing.",
  },
  {
    id: 3,
    name: "Right valve-cover gasket",
    zone: "Top",
    likelihood: "Common",
    clue: "Passenger-side head or block is wet below the cover rail.",
    confirm: "Inspect the entire rail, bolt grommets, PCV fittings, and rear corner.",
  },
  {
    id: 4,
    name: "PCV system / crankcase pressure",
    zone: "Top",
    likelihood: "Common",
    clue: "More than one fresh seal leaks, cap puffs at idle, or leaks return quickly.",
    confirm: "Check hoses and restrictions before replacing another seal; pressure is a cause, not a gasket.",
  },
  {
    id: 5,
    name: "Oil-pressure sensor / seal",
    zone: "Top",
    likelihood: "Possible",
    clue: "Oil pools high at the rear of the engine and runs down like a rear-main leak.",
    confirm: "Inspect behind the intake with a borescope before condemning the transmission-side seals.",
  },
  {
    id: 6,
    name: "Lifter-oil manifold / valley-cover seal",
    zone: "Top",
    likelihood: "Possible",
    clue: "Oil collects in the valley or emerges from the rear after the top is cleaned.",
    confirm: "Remove the intake only after dye proves the leak is underneath it.",
  },
  {
    id: 7,
    name: "Vacuum pump / oil feed",
    zone: "Front",
    likelihood: "Possible",
    clue: "Oil near the side-mounted pump, pump belt, vacuum line, or inside the brake booster line.",
    confirm: "Identify the fluid. Engine oil in the vacuum circuit requires immediate brake-system attention.",
  },
  {
    id: 8,
    name: "Cam / VVT actuator seals",
    zone: "Front",
    likelihood: "Possible",
    clue: "Fresh oil begins around a front-cover electrical component rather than the cover edge.",
    confirm: "Clean the connector and bore; use dye to separate an O-ring leak from cover seepage.",
  },
  {
    id: 9,
    name: "Front-cover perimeter",
    zone: "Front",
    likelihood: "Possible",
    clue: "A vertical wet seam starts above the oil pan and behind the front accessories.",
    confirm: "Trace upward past the crank seal; airflow can push front-cover oil rearward.",
  },
  {
    id: 10,
    name: "Front crankshaft seal",
    zone: "Front",
    likelihood: "Common",
    clue: "Oil radiates from behind the harmonic balancer and slings onto nearby parts.",
    confirm: "Remove the belt and inspect the balancer hub; check crankcase pressure and hub wear.",
  },
  {
    id: 11,
    name: "Gen-5 balancer bolt / washer seal",
    zone: "Front",
    likelihood: "Possible",
    clue: "Leak began after balancer or front-cover work and appears at the crank nose.",
    confirm: "Verify the correct Gen-5 two-piece bolt/washer arrangement; a Gen-4 bolt will leak.",
  },
  {
    id: 12,
    name: "Oil filter seal / filter body",
    zone: "Bottom",
    likelihood: "Common",
    clue: "Oil begins at the filter, especially immediately after an oil change.",
    confirm: "Check for a double gasket, loose filter, damaged sealing pad, or punctured can.",
  },
  {
    id: 13,
    name: "Filter adapter / cooler seals",
    zone: "Bottom",
    likelihood: "Possible",
    clue: "The area above or beside the filter is wet while the filter gasket stays dry.",
    confirm: "Degrease and inspect fittings and adapter seams under pressure.",
  },
  {
    id: 14,
    name: "Oil-cooler lines, if equipped",
    zone: "Bottom",
    likelihood: "Possible",
    clue: "Wet crimps, hose jackets, radiator connections, or a forward puddle.",
    confirm: "Inspect cold and hot; flex only enough to expose a cracked crimp—never kink the line.",
  },
  {
    id: 15,
    name: "Lower pan seal / drain plug",
    zone: "Bottom",
    likelihood: "Common",
    clue: "Oil begins at the small lower-pan flange, plug washer, threads, or damaged pan.",
    confirm: "Clean the flange, dust with talc, and separate a flange leak from oil running down the upper pan.",
  },
  {
    id: 16,
    name: "Upper oil-pan to block seam",
    zone: "Bottom",
    likelihood: "Common",
    clue: "The cast upper-pan rail wets first, often at a front or rear T-joint.",
    confirm: "Dye-test the full perimeter. Do not reseal the lower pan if the wet edge starts above it.",
  },
  {
    id: 17,
    name: "Oil-level sensor / dipstick-tube seal",
    zone: "Bottom",
    likelihood: "Possible",
    clue: "A localized leak surrounds a pan-mounted sensor or the tube entry point.",
    confirm: "Unplug, clean, and inspect the seal—not the harness—for the first fluorescent ring.",
  },
  {
    id: 18,
    name: "Rear crankshaft seal",
    zone: "Rear",
    likelihood: "Possible",
    clue: "Oil originates inside the bellhousing after every source above it is proven dry.",
    confirm: "Use dye and a borescope through the inspection opening before transmission removal.",
  },
  {
    id: 19,
    name: "Rear engine-cover gasket",
    zone: "Rear",
    likelihood: "Possible",
    clue: "Oil runs down the block-to-cover joint and mimics a rear-main leak.",
    confirm: "The rear main can be dry while the cover perimeter or pan/cover T-joint is wet.",
  },
  {
    id: 20,
    name: "Head gasket / gallery plug / casting",
    zone: "Rear",
    likelihood: "Rare",
    clue: "A proven oil trail starts at a head-to-block joint, threaded gallery plug, crack, or porous casting.",
    confirm: "Rule out every serviceable seal above it, then pressure-test and inspect with magnification.",
  },
];

const diagnosticSteps = [
  {
    number: "01",
    title: "Identify the fluid",
    text: "Engine oil is amber to black and slick. ATF is usually red/brown, coolant dries crusty, brake fluid attacks paint, and gear oil reeks. Do not repair the wrong system.",
  },
  {
    number: "02",
    title: "Find the highest wet point",
    text: "Airflow and gravity move oil down and rearward. Start above the stain, not at the lowest dripping bolt.",
  },
  {
    number: "03",
    title: "Build a clean baseline",
    text: "Protect connectors, degrease the suspected zone, rinse carefully, dry completely, and photograph the clean surfaces.",
  },
  {
    number: "04",
    title: "Prove it under load",
    text: "Use engine-oil-compatible UV dye or aerosol developer/talc. Idle, raise rpm briefly, road-test, then inspect before the oil spreads.",
  },
  {
    number: "05",
    title: "Repair the cause",
    text: "Check PCV restriction, crankcase pressure, warped flanges, worn hubs, and wrong hardware. A new gasket cannot outvote a root cause.",
  },
  {
    number: "06",
    title: "Verify twice",
    text: "Clean again. Recheck after the first heat cycle and after a longer drive. A dry lift is evidence; wishful thinking is not.",
  },
];

const repairProcedures: RepairProcedure[] = [
  {
    code: "R01",
    title: "Filter, drain plug, fill cap, and filler-neck seals",
    covers: "Leak points 01, 12, and part of 15",
    difficulty: "Driveway",
    access: "Top of engine plus the filter and drain plug underneath.",
    parts: [
      "VIN-matched oil filter",
      "New drain-plug seal or complete plug if threads are damaged",
      "Oil-fill cap seal/cap as required",
      "Correct dexos-approved oil and measured refill container",
    ],
    steps: [
      "Warm the engine only enough to suspend contamination, then shut it off and secure the truck on level stands.",
      "Drain the oil. Inspect the plug, captive seal, female pan threads, and oil for metal before cleaning anything.",
      "Remove the filter and confirm its old gasket came off with it. A double gasket can dump oil in seconds.",
      "Clean the filter pad. Oil the new filter gasket lightly and install exactly as the filter manufacturer specifies—no wrench gorilla routine.",
      "Replace the damaged plug or seal. If pan threads are pulled, repair the thread properly or replace the lower pan; do not stack washers.",
      "Clean the fill neck and inspect the cap seal. Replace a hardened, split, or flattened seal/cap.",
      "Refill to the owner-manual quantity, run briefly, shut down, wait, recheck the dipstick, and inspect under pressure.",
    ],
    traps:
      "Oil spilled during service can imitate a leak for days. Clean the crossmember and shields before judging the repair.",
  },
  {
    code: "R02",
    title: "Left or right valve-cover gasket",
    covers: "Leak points 02 and 03",
    difficulty: "Advanced",
    access: "Top-side; coil, harness, PCV, and hose clearance varies by bank.",
    parts: [
      "Bank-correct molded valve-cover gasket",
      "Bolt grommets/seals if serviced separately",
      "PCV fittings or cover assembly if damaged",
      "Small amount of OE-specified sealant only where GM calls for it",
    ],
    steps: [
      "Disconnect the battery negative cable and photograph every hose, harness clip, ground, and ignition connection.",
      "Remove the intake duct and only the coils, brackets, PCV hoses, and harness retainers blocking the chosen cover.",
      "Blow debris away from the cover perimeter. Remove fasteners in a gradual outside-to-inside pattern.",
      "Lift the cover straight up. Never pry against the aluminum head sealing surface.",
      "Remove the old gasket, clean the groove and head rail with plastic tools, and check the cover for cracks, pulled inserts, or distortion.",
      "Seat the new gasket fully in the groove. Add sealant only at the OE-specified joints—never coat the entire molded gasket.",
      "Lower the cover without rolling the gasket. Hand-start every fastener and use the VIN-specific GM sequence and torque.",
      "Reconnect grounds, coils, and PCV plumbing. Clean the head/exhaust area and verify after two heat cycles.",
    ],
    traps:
      "The rear corner is easy to roll out of its groove. Use a mirror before tightening; if you cannot see the gasket, you cannot prove it stayed put.",
  },
  {
    code: "R03",
    title: "PCV restriction and crankcase-pressure correction",
    covers: "Leak point 04 and the root cause behind repeat seal failures",
    difficulty: "Driveway",
    access: "Valve-cover fittings, fresh-air tube, intake connection, and related hoses.",
    parts: [
      "Cracked or restricted molded PCV/fresh-air hoses",
      "Valve cover if the calibrated PCV passage is integral and defective",
      "New hose clamps/seals where specified",
    ],
    steps: [
      "Inspect every crankcase hose for collapse, sludge, ice, splits, kinked routing, or a loose fitting.",
      "Check for abnormal crankcase pressure with the approved GM test method. Do not rely on the oil-cap dance as a precise measurement.",
      "Clean serviceable passages; replace any calibrated or molded part that GM identifies as non-serviceable.",
      "Check for excessive blow-by if pressure remains high with clear plumbing. A seal cannot fix worn cylinders.",
      "Repair the pressure source before replacing the seal it pushed out, then repeat the pressure test hot.",
    ],
    traps:
      "Do not install a random vented cap or catch-can plumbing. The LV3 system is calibrated; unmetered air can create new drivability problems.",
  },
  {
    code: "R04",
    title: "Oil-pressure sensor and lifter-oil manifold / valley seal",
    covers: "Leak points 05 and 06",
    difficulty: "Advanced",
    access: "High rear/top of engine; intake-manifold removal may be required.",
    parts: [
      "VIN-matched pressure sensor and its seal",
      "Sensor screen/filter only if the parts catalog and procedure call for it",
      "Intake seals and valley/VLOM gasket if opened",
      "Fuel-line seals and single-use fasteners specified by GM",
    ],
    steps: [
      "Prove the source with a borescope before removing the intake. Oil arriving from a valve cover is not a sensor leak.",
      "Relieve fuel pressure using the service procedure, disconnect the battery, and keep all dirt away from direct-injection connections.",
      "Label and disconnect the intake duct, electrical connectors, purge/PCV/vacuum lines, and high-pressure-fuel components required by GM SI.",
      "Remove the intake evenly. Cover every open intake port immediately with clean, lint-free protection.",
      "Replace the leaking sensor/seal or lift the manifold cover only after the wet joint is confirmed. Inspect the mating surface and oil passages.",
      "Use new required seals, route harnesses in their original retainers, and follow the published tightening sequence.",
      "Prime as required, key on for a fuel-leak inspection, then start and inspect both oil and fuel systems.",
    ],
    traps:
      "Direct-injection fuel service is not casual work. Fuel under high pressure can penetrate skin; use the exact depressurization and line-replacement rules.",
  },
  {
    code: "R05",
    title: "Engine-mounted vacuum pump, belt, and oil-contaminated vacuum circuit",
    covers: "Leak point 07 and the GM brake-assist bulletin path",
    difficulty: "Advanced",
    access: "Side of engine; belt-drive and line access from above/below.",
    parts: [
      "VIN-confirmed vacuum-pump assembly",
      "Vacuum-pump belt kit",
      "Pump seal/gasket if cataloged for the exact assembly",
      "Contaminated booster line, booster, and master cylinder when engine oil entered the circuit",
    ],
    steps: [
      "If the brake pedal is hard or oil is found in the booster line, stop driving and identify the fluid.",
      "Run the GM brake-system vacuum-source test. Low vacuum alone does not automatically condemn the pump.",
      "Disconnect the battery, remove the shields and accessory belt components required for access, and note the small pump-belt routing.",
      "Cap open vacuum and oil passages. Remove the pump without levering against the block sealing surface.",
      "Inspect the drive, sealing face, line, and booster. Replace every oil-contaminated part required by GM bulletin PIT5361B—not only the pump.",
      "Install the VIN-matched pump and belt with the published alignment and torque procedure.",
      "Verify vacuum, brake-pedal feel, oil tightness, and any stored brake-assist faults before road testing.",
    ],
    traps:
      "An externally oily pump and engine oil inside the vacuum circuit are different failures. Internal oil migration turns this into brake work.",
  },
  {
    code: "R06",
    title: "Front crank seal and Gen-5 balancer bolt/washer",
    covers: "Leak points 10 and 11",
    difficulty: "Advanced",
    access: "Front of engine after fan/shroud/belt clearance as equipped.",
    parts: [
      "Front crankshaft seal",
      "Correct Gen-5 harmonic-balancer bolt/washer hardware",
      "Balancer if the seal surface is grooved or damaged",
      "Specified installation lubricant/sealant",
    ],
    steps: [
      "Remove the belt and prove oil begins behind the balancer—not at the front-cover perimeter above it.",
      "Create working clearance using the VIN-specific fan, shroud, and hose procedure. Protect the radiator.",
      "Hold the crankshaft with the correct tool, remove the balancer bolt, and use the proper puller. Never hammer the crank.",
      "Inspect the key, crank nose, balancer hub, and cover bore. A grooved hub will quickly ruin a new seal.",
      "Extract the seal without scratching the cover. Drive the new seal square to the published depth with the correct installer.",
      "Install the balancer with an installation tool; do not draw it on with the final bolt.",
      "Use the correct Gen-5 two-piece sealing bolt/washer and the exact angle/torque procedure from current GM SI.",
    ],
    traps:
      "GM bulletin PIP5156 warns that Gen-5 crank hardware seals pressurized oil. A Gen-4 bolt can create the very leak you are fixing.",
  },
  {
    code: "R07",
    title: "Front-cover perimeter, cam/VVT seals, and cover reseal",
    covers: "Leak points 08 and 09",
    difficulty: "Major",
    access: "Cooling and front-drive teardown; lower-pan joint must be released correctly.",
    parts: [
      "Front-cover gasket/sealant package",
      "Front crank seal",
      "Cam/VVT actuator O-rings or seals",
      "Coolant, oil, and one-time-use hardware specified by GM",
    ],
    steps: [
      "Map the exact wet edge with dye. Replace a leaking actuator O-ring alone if the cover seam is dry.",
      "Drain oil and coolant as the procedure requires. Remove front-drive, cooling, balancer, and brackets needed for unobstructed cover removal.",
      "Support the engine where required and release the lower-pan/front-cover fasteners and T-joints without bending either flange.",
      "Remove the cover squarely. Inspect its flatness, crank-seal bore, oil passages, dowels, and block surface.",
      "Clean with plastic/brass tools and solvent that leaves no residue. Keep abrasive debris out of the engine.",
      "Install new seals, apply the specified bead only in the published locations, and use guide studs/dowels so the cover lands once.",
      "Align the cover to the oil-pan rail before final tightening. Follow the staged sequence and sealant working-time limit.",
      "Refill both systems, prime oil pressure, bleed cooling, and inspect the front cover hot.",
    ],
    traps:
      "A beautiful bead that skins over before assembly is still a failed repair. Dry-fit everything and stage your tools before opening the sealant.",
  },
  {
    code: "R08",
    title: "Filter adapter, oil-cooler seals, and cooler lines",
    covers: "Leak points 13 and 14",
    difficulty: "Advanced",
    access: "Lower side of engine to radiator; configuration is equipment-dependent.",
    parts: [
      "VIN-matched adapter seals/O-rings",
      "Complete cooler-line assembly when a crimp or hose leaks",
      "Retaining clips and radiator/adapter seals",
      "Oil, filter, and coolant if the selected cooler circuit requires it",
    ],
    steps: [
      "Confirm the truck is equipped with the suspected cooler hardware; do not order from a generic engine list.",
      "Clean the adapter, hose crimps, and radiator connections. Run hot and watch each joint separately.",
      "Drain the affected fluids and protect the alternator, exhaust, and connectors from spillage.",
      "Release line retainers with the specified tool. Cap every opening and never twist the fixed cooler neck.",
      "Replace the full hose for a leaking crimp; replace only cataloged seals for a dry, undamaged tube and fitting.",
      "Route the new line through every factory clip with exhaust and steering clearance at full travel.",
      "Refill, start, inspect at idle, then recheck after the thermostat and oil reach operating temperature.",
    ],
    traps:
      "A hose can look dry cold and leak hot. Also verify the filter seal above/below the adapter before buying lines.",
  },
  {
    code: "R09",
    title: "Oil-level sensor, dipstick-tube seal, crank sensor, and gallery plugs",
    covers: "Leak points 17 and 20 plus secondary block penetrations",
    difficulty: "Advanced",
    access: "Pan and block locations; some rear items require starter or transmission-side clearance.",
    parts: [
      "Sensor-specific O-ring/seal",
      "Dipstick-tube seal",
      "Crank-sensor O-ring if proven wet",
      "Correct threaded gallery plug and GM-specified thread sealant",
    ],
    steps: [
      "Mark the exact first wet circle with dye; nearby pan seams can make a dry sensor look guilty.",
      "Disconnect the battery, unplug the component, and clean the connector before removal.",
      "Drain oil when the opening is below the oil level. Remove the retainer and pull the part straight from its bore.",
      "Inspect the bore and component for corrosion, scoring, or a cracked body. Never install a new O-ring over a burr.",
      "Lubricate the new seal with the specified fluid, install without twisting, and tighten the retainer to the VIN-specific value.",
      "For a gallery plug, verify its identity in GM SI before removal; the wrong plug can open a pressurized or precision oil passage.",
      "Refill as needed and inspect while hot and under rpm.",
    ],
    traps:
      "Electrical connectors often hold oil that migrated from somewhere else. The first fluorescent ring at the sealing bore is the proof.",
  },
  {
    code: "R10",
    title: "Rear main seal and rear engine-cover gasket",
    covers: "Leak points 18 and 19",
    difficulty: "Major",
    access: "Transmission and flexplate removal; rear-cover/pan alignment is critical.",
    parts: [
      "Rear engine-cover assembly or gasket/seal package as specified",
      "Rear crankshaft seal and installation/alignment tools",
      "Flexplate and torque-converter fasteners if one-time-use",
      "Rear oil-pan T-joint sealant and transmission fluids as required",
    ],
    steps: [
      "Dye-test, inspect the valley, valve-cover rear corners, oil-pressure sensor, and upper-pan rail first. The transmission does not come out on a guess.",
      "Disconnect the battery, support the transmission, remove driveshaft(s), exhaust/crossmembers, cooler/electrical links, starter, converter fasteners, and transmission per GM SI.",
      "Mark flexplate orientation where the procedure permits, remove it, and inspect for oil inside the bellhousing.",
      "Separate rear-main-lip leakage from rear-cover perimeter leakage. Check crank sealing surface and crankcase pressure.",
      "Remove the rear cover without gouging the block or pan. Clean all three intersecting sealing planes.",
      "Install the seal/cover with the dedicated centering and depth tools. Align the cover to the oil-pan rail before final tightening.",
      "Renew the rear T-joints exactly as specified, reassemble with required single-use hardware, refill, and verify converter seating before startup.",
    ],
    traps:
      "A converter that is not fully seated can destroy the transmission pump on startup. Measure seating depth before mating the transmission.",
  },
  {
    code: "R11",
    title: "External head-gasket leak, gallery-plug failure, or damaged casting",
    covers: "Leak point 20—the rare bucket",
    difficulty: "Major",
    access: "Depends on the proven source; engine removal may be the sane path.",
    parts: [
      "Only parts identified after measurement and pressure testing",
      "New torque-to-yield fasteners and all disturbed seals",
      "Machine-shop inspection when flatness or cracking is in question",
    ],
    steps: [
      "Strip-clean a wide area, apply dye, and document the first wet point from cold start through full temperature.",
      "Rule out every component above and any oil carried by airflow. Pressure-test the crankcase/oil path only with an approved method.",
      "For a head joint, test compression, leak-down, cooling-system integrity, and sealing-surface flatness before teardown.",
      "For a plug, confirm the passage and approved sealant in GM SI. For a crack or porosity, use dye penetrant or machine-shop testing.",
      "Choose replacement or professional repair based on measured damage—not the hope that RTV can become structural aluminum.",
    ],
    traps:
      "These failures are possible, not common. If the diagnosis jumps here before dye and top-down inspection, start the diagnosis over.",
  },
];

const zoneCopy: Record<string, string> = {
  All: "Every mapped external oil-leak path",
  Top: "Leaks that travel down and impersonate expensive repairs",
  Front: "Balancer, cover, actuator, and vacuum-pump paths",
  Bottom: "Filter, cooler, sensor, and upper/lower pan paths",
  Rear: "Bellhousing-area leaks that require proof before teardown",
};

function Arrow() {
  return <span aria-hidden="true">↗</span>;
}

export default function Home() {
  const [activeZone, setActiveZone] = useState("All");
  const [likelihood, setLikelihood] = useState("All");
  const [completed, setCompleted] = useState<number[]>([]);
  const [panMode, setPanMode] = useState<"lower" | "upper">("lower");

  const filteredLeaks = useMemo(
    () =>
      leakPoints.filter(
        (point) =>
          (activeZone === "All" || point.zone === activeZone) &&
          (likelihood === "All" || point.likelihood === likelihood),
      ),
    [activeZone, likelihood],
  );

  const toggleStep = (index: number) => {
    setCompleted((current) =>
      current.includes(index)
        ? current.filter((item) => item !== index)
        : [...current, index],
    );
  };

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Leak Atlas home">
          <span className="brand-mark">L/A</span>
          <span>
            <strong>Leak Atlas</strong>
            <small>Field service manual</small>
          </span>
        </a>
        <nav aria-label="Primary navigation">
          <a href="#diagnose">Diagnose</a>
          <a href="#map">Leak map</a>
          <a href="#repairs">Repairs</a>
          <a href="#oil-pan">Oil pan</a>
        </nav>
        <a className="header-cta" href="#diagnose">
          Start diagnosis <Arrow />
        </a>
      </header>

      <section className="hero" id="top">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="eyebrow">
              <span>Workbench diagnostic</span>
              <span>2016 / K2XX / LV3</span>
            </div>
            <h1>
              Find the leak.
              <br />
              <em>Prove it.</em> Fix it once.
            </h1>
            <p className="hero-lede">
              A hands-on oil-leak field manual for the 2016 Chevrolet Silverado
              1500 with the 4.3L EcoTec3 LV3 V6—built for the driveway, not the
              waiting room.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#diagnose">
                Run the 15-minute check <Arrow />
              </a>
              <a className="button button-ghost" href="#map">
                Open all 20 leak paths
              </a>
            </div>
            <div className="hero-stats" aria-label="Manual coverage">
              <div>
                <strong>20</strong>
                <span>mapped leak paths</span>
              </div>
              <div>
                <strong>4</strong>
                <span>inspection zones</span>
              </div>
              <div>
                <strong>2</strong>
                <span>oil-pan access paths</span>
              </div>
            </div>
          </div>

          <div className="hero-visual" aria-label="Engine inspection illustration">
            <div className="visual-grid" aria-hidden="true" />
            <div className="engine-plate">
              <div className="engine-top">
                <span className="bank bank-left">BANK 1</span>
                <span className="intake">4.3L<br />LV3</span>
                <span className="bank bank-right">BANK 2</span>
              </div>
              <div className="engine-front">
                <span className="pulley large" />
                <span className="pulley small one" />
                <span className="pulley small two" />
                <span className="belt" />
              </div>
            </div>
            <div className="callout callout-top">
              <span className="callout-dot" />
              Start above the stain
            </div>
            <div className="callout callout-bottom">
              <span className="callout-dot danger" />
              Track fresh oil only
            </div>
            <div className="inspection-stamp">
              <small>Rule 01</small>
              <strong>TOP → DOWN</strong>
            </div>
          </div>
        </div>
        <div className="fitment-strip">
          <span className="fitment-label">Fitment gate</span>
          <p>
            Confirm the underhood emissions label says <strong>4.3L / LV3</strong>.
            This is not the older 4.3 Vortec guide.
          </p>
          <span className="fitment-tag">Silverado 1500</span>
          <span className="fitment-tag">2WD + 4WD notes</span>
        </div>
      </section>

      <section className="stop-strip" aria-label="Emergency stop conditions">
        <strong>Shut it off now</strong>
        <span>Low-oil-pressure warning</span>
        <span>Active stream or rapid loss</span>
        <span>Oil on exhaust / smoke</span>
        <span>Hard brake pedal + oil in vacuum line</span>
      </section>

      <section className="vehicle-photo">
        <img
          src="/silverado-service-bay-hero.webp"
          alt="2016-generation Chevrolet Silverado with its hood open in a professional service bay"
        />
        <div>
          <span className="kicker">Vehicle gate / before the first wrench</span>
          <h2>2016 Silverado 1500.<br />4.3L EcoTec3 LV3.</h2>
          <p>
            Confirm all three. A 2500HD, older 4.3 Vortec, V8, or a different
            K2XX build can change the pan, front-drive, cooler-line, and
            fastener procedures.
          </p>
        </div>
      </section>

      <section className="section diagnosis-section" id="diagnose">
        <div className="section-heading">
          <div>
            <span className="kicker">01 / Diagnose before disassembly</span>
            <h2>The clean-engine protocol</h2>
          </div>
          <p>
            Check each step as you go. Your progress stays on this page only and
            resets when you reload.
          </p>
        </div>
        <div className="diagnostic-layout">
          <div className="step-list">
            {diagnosticSteps.map((step, index) => {
              const done = completed.includes(index);
              return (
                <button
                  type="button"
                  className={`diagnostic-step ${done ? "is-done" : ""}`}
                  key={step.number}
                  onClick={() => toggleStep(index)}
                  aria-pressed={done}
                >
                  <span className="step-number">{done ? "✓" : step.number}</span>
                  <span className="step-copy">
                    <strong>{step.title}</strong>
                    <span>{step.text}</span>
                  </span>
                  <span className="step-check">{done ? "Done" : "Check"}</span>
                </button>
              );
            })}
          </div>
          <aside className="tool-card">
            <span className="card-label">Minimum proof kit</span>
            <h3>Don’t start with a parts cannon.</h3>
            <ul>
              <li>Bright inspection light + mirror</li>
              <li>Phone camera or borescope</li>
              <li>Degreaser, brush, rinse bottle</li>
              <li>UV dye made for engine oil</li>
              <li>UV lamp + amber glasses</li>
              <li>White shop towels / aerosol developer</li>
              <li>Cardboard drip map + paint marker</li>
            </ul>
            <div className="tool-note">
              <strong>Cheap trick</strong>
              <p>
                After cleaning, a light dusting of unscented foot powder makes a
                fresh oil track show up fast.
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section className="section map-section" id="map">
        <div className="section-heading map-heading">
          <div>
            <span className="kicker">02 / Complete external leak inventory</span>
            <h2>The LV3 leak map</h2>
          </div>
          <p>{zoneCopy[activeZone]}</p>
        </div>

        <div className="filter-row">
          <div className="segmented" aria-label="Filter by engine zone">
            {["All", "Top", "Front", "Bottom", "Rear"].map((zone) => (
              <button
                type="button"
                key={zone}
                className={activeZone === zone ? "active" : ""}
                onClick={() => setActiveZone(zone)}
              >
                {zone}
              </button>
            ))}
          </div>
          <label>
            Likelihood
            <select
              value={likelihood}
              onChange={(event) => setLikelihood(event.target.value)}
            >
              <option>All</option>
              <option>Common</option>
              <option>Possible</option>
              <option>Rare</option>
            </select>
          </label>
        </div>

        <div className="map-layout">
          <div className="zone-diagram" aria-label="Simplified engine zone diagram">
            <div className="orientation">
              <span>Firewall / rear</span>
              <span>Radiator / front ↓</span>
            </div>
            <div className="diagram-engine">
              <div className="diagram-bank left">
                <span>LEFT COVER</span>
              </div>
              <div className="diagram-valley">
                <span>INTAKE / VALLEY</span>
              </div>
              <div className="diagram-bank right">
                <span>RIGHT COVER</span>
              </div>
              <div className="diagram-front">
                <span>FRONT COVER</span>
              </div>
              <div className="diagram-pan">
                <span>UPPER + LOWER PAN</span>
              </div>
              {[2, 3, 5, 6, 9, 10, 12, 15, 16, 18, 19].map((number, index) => (
                <button
                  type="button"
                  className={`map-pin pin-${index + 1}`}
                  key={number}
                  onClick={() => {
                    const point = leakPoints.find((item) => item.id === number);
                    if (point) setActiveZone(point.zone);
                  }}
                  aria-label={`Show leak point ${number}`}
                >
                  {number}
                </button>
              ))}
            </div>
            <p>
              Orientation map—not a fastener diagram. Use it to choose an
              inspection zone, then verify the exact source on your engine.
            </p>
          </div>

          <div className="leak-list" aria-live="polite">
            {filteredLeaks.map((point) => (
              <article className="leak-card" key={point.id}>
                <span className="leak-id">{String(point.id).padStart(2, "0")}</span>
                <div>
                  <div className="leak-title-row">
                    <h3>{point.name}</h3>
                    <span className={`likelihood ${point.likelihood.toLowerCase()}`}>
                      {point.likelihood}
                    </span>
                  </div>
                  <p>{point.clue}</p>
                  <details>
                    <summary>How to prove it</summary>
                    <p>{point.confirm}</p>
                  </details>
                </div>
                <span className="zone-tag">{point.zone}</span>
              </article>
            ))}
            {filteredLeaks.length === 0 && (
              <p className="empty-state">No leak points match those filters.</p>
            )}
          </div>
        </div>
      </section>

      <section className="photo-break" aria-label="UV dye diagnosis example">
        <img
          src="/uv-dye-oil-leak-inspection.webp"
          alt="Mechanic tracing a fluorescent oil-dye trail under an engine with a UV light"
        />
        <div className="photo-break-copy">
          <span className="kicker">The money-saving move</span>
          <h2>Catch the first glowing edge.</h2>
          <p>
            The bright trail below is already contaminated. Follow it upward to
            the highest fresh fluorescent point, photograph it, clean again,
            and repeat. That second repeatable result is your repair target.
          </p>
          <div className="photo-caution">
            Method image only—the leak shown is not a component-location diagram.
          </div>
        </div>
      </section>

      <section className="section repairs-section" id="repairs">
        <div className="section-heading">
          <div>
            <span className="kicker">03 / Repair library</span>
            <h2>Open only the job you proved.</h2>
          </div>
          <p>
            Each procedure includes access, parts planning, the working order,
            and the trap most likely to make you do it twice.
          </p>
        </div>

        <div className="repair-index">
          <div className="repair-index-head">
            <span>Procedure</span>
            <span>Access + parts + steps</span>
            <span>Level</span>
          </div>
          {repairProcedures.map((repair) => (
            <details className="repair-procedure" key={repair.code}>
              <summary>
                <span className="repair-code">{repair.code}</span>
                <span>
                  <strong>{repair.title}</strong>
                  <small>{repair.covers}</small>
                </span>
                <span className={`difficulty ${repair.difficulty.toLowerCase()}`}>
                  {repair.difficulty}
                </span>
              </summary>
              <div className="repair-body">
                <div className="repair-sidebar">
                  <div>
                    <span>Access</span>
                    <p>{repair.access}</p>
                  </div>
                  <div>
                    <span>Parts bench</span>
                    <ul>
                      {repair.parts.map((part) => (
                        <li key={part}>{part}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <ol className="repair-steps">
                  {repair.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
                <div className="trap-card">
                  <span>Do-it-twice trap</span>
                  <p>{repair.traps}</p>
                </div>
              </div>
            </details>
          ))}
        </div>
      </section>

      <section className="section pan-section" id="oil-pan">
        <div className="section-heading">
          <div>
            <span className="kicker">04 / Dedicated oil-pan teardown</span>
            <h2>First decide which pan is leaking.</h2>
          </div>
          <p>
            The LV3 uses a lower closure and a structural upper-pan joint. They
            are not the same repair, and the labor difference is nasty.
          </p>
        </div>

        <div className="pan-selector" role="group" aria-label="Choose oil pan repair">
          <button
            type="button"
            className={panMode === "lower" ? "active" : ""}
            onClick={() => setPanMode("lower")}
            aria-pressed={panMode === "lower"}
          >
            <span>Path A</span>
            Lower pan / drain area
            <small>Usually serviceable without removing the front axle</small>
          </button>
          <button
            type="button"
            className={panMode === "upper" ? "active" : ""}
            onClick={() => setPanMode("upper")}
            aria-pressed={panMode === "upper"}
          >
            <span>Path B</span>
            Upper pan / block seam
            <small>Major access—2WD and 4WD split here</small>
          </button>
        </div>

        {panMode === "lower" ? (
          <div className="pan-workorder">
            <aside className="workorder-meta">
              <span className="paper-label">Work order / lower closure</span>
              <h3>Prove the wet edge is below the cast upper-pan rail.</h3>
              <dl>
                <div><dt>Truck</dt><dd>Level, frame-supported</dd></div>
                <div><dt>Engine</dt><dd>Cool, battery disconnected</dd></div>
                <div><dt>Consumables</dt><dd>Oil, filter, sealant/gasket by VIN</dd></div>
                <div><dt>Final gate</dt><dd>Sealant cure + hot recheck</dd></div>
              </dl>
              <p>
                If dye begins at the upper pan, stop. Resealing the lower closure
                will make it prettier, not fixed.
              </p>
            </aside>
            <ol className="big-steps">
              <li><strong>Secure and expose.</strong><span>Disconnect battery negative. Raise by approved points, support the frame, chock wheels, and remove skid plate or splash shields. Never work under a jack.</span></li>
              <li><strong>Drain and document.</strong><span>Drain the oil, remove the filter if access requires it, and photograph routing, retainers, and bolt lengths before disassembly.</span></li>
              <li><strong>Remove the lower closure.</strong><span>Remove fasteners gradually. Break the seal only at approved pry locations using a thin non-marring separator; bent flanges do not reseal.</span></li>
              <li><strong>Clean without feeding the engine.</strong><span>Block open passages. Scrape with plastic/brass tools, finish with residue-free cleaner, and vacuum debris away. Inspect flange flatness and cracks.</span></li>
              <li><strong>Dry-fit the landing.</strong><span>Practice the installation path, confirm every fastener, and stage tools before applying the VIN-specified gasket or sealant bead.</span></li>
              <li><strong>Seal once.</strong><span>Apply only the published bead size and T-joint dabs. Land the pan without sliding, hand-start every bolt, then follow the GM sequence and torque.</span></li>
              <li><strong>Cure, refill, verify.</strong><span>Honor the sealant cure window. Refill with the correct oil/filter, start while watching pressure, then inspect cold, hot, and after the first road test.</span></li>
            </ol>
          </div>
        ) : (
          <div className="upper-pan-layout">
            <div className="drivetrain-split">
              <article>
                <span className="paper-label">2WD access branch</span>
                <h3>No front differential. Still not “easy.”</h3>
                <p>
                  Exhaust, starter, braces, steering/crossmember clearance, and
                  engine height determine the removal path. Support the engine
                  from above and follow VIN-specific SI before loosening a
                  structural member.
                </p>
              </article>
              <article>
                <span className="paper-label">4WD access branch</span>
                <h3>The front axle assembly blocks the party.</h3>
                <p>
                  Plan on front-drive-axle/differential disconnection or
                  lowering as the GM procedure directs. Support the assembly;
                  never hang it by axle seals, wiring, vent hose, or steering
                  components.
                </p>
              </article>
            </div>
            <ol className="big-steps upper-steps">
              <li><strong>Print the VIN procedure first.</strong><span>Record torque sequence, one-time-use fasteners, sealant type, bead size, working time, and 2WD/4WD access operations before the truck is disabled.</span></li>
              <li><strong>Isolate and drain.</strong><span>Disconnect battery negative, drain oil, remove filter, shields, and only the exhaust/crossmembers specified for clearance. Label every connector and ground.</span></li>
              <li><strong>Support the powertrain safely.</strong><span>Use an engine support fixture or approved lifting points. Never lift by the pan being removed. Support transmission and front axle independently as required.</span></li>
              <li><strong>Clear the pan.</strong><span>Remove starter, braces, pan-linked brackets, lower closure, oil pickup, and the 2WD/4WD obstruction set from GM SI. Replace the pickup-tube seal during reassembly.</span></li>
              <li><strong>Drop the upper pan square.</strong><span>Inventory fastener lengths and hidden bolts. Separate only at approved points; avoid the block, rear cover, and front cover sealing rails.</span></li>
              <li><strong>Inspect three sealing systems.</strong><span>Check the block rail, front/rear cover intersections, upper-pan flatness, pickup, baffle, sensor bores, and every threaded hole for damage or trapped oil.</span></li>
              <li><strong>Clean and stage.</strong><span>Remove old sealant without abrasive discs. Flush blind holes, dry the rails, install guide studs, and rehearse the one-motion landing before opening sealant.</span></li>
              <li><strong>Align before torque.</strong><span>Apply the exact bead and T-joint dabs, land the pan without smearing, align it to the front and rear covers, then hand-start and tighten in the published stages.</span></li>
              <li><strong>Rebuild the access stack.</strong><span>Install pickup with new seal, lower closure, axle/crossmembers/exhaust, starter, grounds, shields, filter, and fluids. Verify axle seals and exhaust clearance.</span></li>
              <li><strong>Prime and prove.</strong><span>Use the GM oil-system priming procedure, confirm pressure immediately on startup, inspect on the lift, then recheck after a full heat cycle and road test.</span></li>
            </ol>
          </div>
        )}

        <div className="torque-lockout">
          <strong>Torque lockout</strong>
          <p>
            This manual deliberately does not guess at pan, cover, sensor,
            balancer, or one-time-use fastener values. Pull the current
            VIN-specific sequence from GM Service Information. Wrong year,
            wrong fastener coating, or inch-pounds confused with foot-pounds can
            turn a leak into a cracked casting.
          </p>
          <a
            href="https://www.gmparts.com/trade-professionals/service-repair-manuals?evar25=xbhub_support_manuals-guides"
            target="_blank"
            rel="noreferrer"
          >
            Open GM Service Information <Arrow />
          </a>
        </div>
      </section>

      <section className="section video-section">
        <div className="section-heading">
          <div>
            <span className="kicker">05 / Visual bench</span>
            <h2>Watch the access before buying parts.</h2>
          </div>
          <p>
            Videos are supplemental. Confirm the engine is the LV3 and compare
            every step against current GM SI before copying a creator.
          </p>
        </div>
        <div className="video-grid">
          <a href="https://www.youtube.com/watch?v=ncyVlOr1fyI" target="_blank" rel="noreferrer" className="video-card">
            <img src="https://img.youtube.com/vi/ncyVlOr1fyI/hqdefault.jpg" alt="" />
            <span className="video-type">LV3 / oil-pan access</span>
            <h3>2015 Silverado 4.3L pan work</h3>
            <p>Useful visual orientation for the same LV3 engine family. Verify drive layout and procedure differences.</p>
            <strong>Watch video <Arrow /></strong>
          </a>
          <a href="https://www.youtube.com/watch?v=BBcuA2oQfs0" target="_blank" rel="noreferrer" className="video-card">
            <img src="https://img.youtube.com/vi/BBcuA2oQfs0/hqdefault.jpg" alt="" />
            <span className="video-type">K2XX / vacuum pump</span>
            <h3>Vacuum-pump location and replacement</h3>
            <p>Pairs with the GM brake-assist bulletin; check exact fitment and oil-contamination consequences.</p>
            <strong>Watch video <Arrow /></strong>
          </a>
          <a href="https://www.youtube.com/watch?v=qlI5ecMKe1c" target="_blank" rel="noreferrer" className="video-card">
            <img src="https://img.youtube.com/vi/qlI5ecMKe1c/hqdefault.jpg" alt="" />
            <span className="video-type">LV3 / teardown anatomy</span>
            <h3>See the 4.3L LV3 apart</h3>
            <p>A teardown view helps explain the upper pan, front cover, AFM/lifter oil manifold, and oil passages.</p>
            <strong>Watch video <Arrow /></strong>
          </a>
        </div>
      </section>

      <section className="section source-section" id="sources">
        <div className="source-intro">
          <span className="kicker">06 / Authority stack</span>
          <h2>Use the manual. Use the VIN. Use your eyes.</h2>
          <p>
            Fitment and fasteners change by option, build date, 2WD/4WD layout,
            and superseded parts. These links are the guardrails behind this
            field manual.
          </p>
        </div>
        <div className="source-list">
          <a href="https://www.gmparts.com/trade-professionals/service-repair-manuals?evar25=xbhub_support_manuals-guides" target="_blank" rel="noreferrer">
            <span>01</span><strong>GM Service Information</strong><small>VIN-specific repair procedures, torque sequences, bulletins, and current parts rules.</small><Arrow />
          </a>
          <a href="https://experience.gm.com/support/vehicle/manuals-guides" target="_blank" rel="noreferrer">
            <span>02</span><strong>GM manuals and guides</strong><small>Owner-manual oil, maintenance, warning, and lifting information.</small><Arrow />
          </a>
          <a href="https://static.nhtsa.gov/odi/tsbs/2013/SB-10063006-2273.pdf" target="_blank" rel="noreferrer">
            <span>03</span><strong>GM bulletin PIP5156</strong><small>Gen-5 harmonic-balancer bolt/washer oil-sealing warning for LV3.</small><Arrow />
          </a>
          <a href="https://static.nhtsa.gov/odi/tsbs/2016/SB-10081053-2280.pdf" target="_blank" rel="noreferrer">
            <span>04</span><strong>GM bulletin PIT5361B</strong><small>Engine oil in the vacuum circuit and required brake-system replacement scope.</small><Arrow />
          </a>
          <a href="https://static.nhtsa.gov/odi/tsbs/2019/MC-10167479-9999.pdf" target="_blank" rel="noreferrer">
            <span>05</span><strong>Vacuum-pump special coverage</strong><small>Check VIN eligibility; time/mileage coverage is vehicle-specific and may have expired.</small><Arrow />
          </a>
        </div>
      </section>

      <footer>
        <div className="brand footer-brand">
          <span className="brand-mark">L/A</span>
          <span><strong>Leak Atlas</strong><small>2016 Silverado 1500 / 4.3L LV3</small></span>
        </div>
        <p>
          Field guidance, not a substitute for GM SI, proper lifting equipment,
          or professional judgment. Stop the engine immediately for low oil
          pressure or rapid loss.
        </p>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
