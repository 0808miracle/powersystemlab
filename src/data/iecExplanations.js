/**
 * Comprehensive IEC / IEEE Engineering Explanations for LeftPanel Inputs
 * Each topic includes:
 * - 2-line plain English explanation
 * - IEC / IEEE Reference
 * - Concrete Real-World Example
 */

export const IEC_EXPLANATIONS = {
  // === FUSE LAB ===
  fuseType: {
    title: 'Fuse Utilization Category',
    plainEnglish: 'The first letter defines breaking range ("g" for full-range overload + short-circuit; "a" for short-circuit only). The second letter defines protected equipment ("G" for cables, "M" for motors, "R" for power semiconductors).',
    iecRef: 'Per IEC 60269-1 Clause 5.7 & IEC 60269-2',
    realExample: 'In residential sub-stations, we use 100A gG fuses to protect distribution cables; in industrial motor pump control panels, we use aM fuses paired with a thermal overload relay.',
    rule: 'Use gG for general cables; use aM for motor circuits with separate thermal overload relays.'
  },
  nhSize: {
    title: 'DIN NH Body Dimension Size',
    plainEnglish: 'Physical ceramic body dimension (NH000 up to NH4a) determining heat dissipation surface area, quartz sand volume, and maximum continuous current carrying capability.',
    iecRef: 'Per DIN 43620 & IEC 60269-2 Section I',
    realExample: 'In compact residential distribution pillars, we fit slim NH000 fuses up to 100A; for a 250kVA transformer feeder, we use large NH2 fuses rated up to 400A.',
    rule: 'Higher NH sizes provide larger quartz sand volume to quench extreme short-circuit arc energies safely.'
  },
  ratedCurrent: {
    title: 'Rated Nominal Current (In)',
    plainEnglish: 'The continuous RMS current the fuse or breaker carries indefinitely under normal ambient temperature without tripping, melting, or exceeding terminal heat limits.',
    iecRef: 'Per IEC 60269-1 Clause 5.2 & IEC 60898-1 Clause 5.2',
    realExample: 'In a 2BHK house, we use C16 (16A) for general lighting circuits and C32 (32A) for split air conditioners.',
    rule: 'Standard sizing rule: Ib (load current) ≤ In (device rating) ≤ Iz (cable ampacity).'
  },
  systemVoltage: {
    title: 'System Operating Voltage (Un)',
    plainEnglish: 'The nominal AC line-to-line operational voltage delivered by the power grid or step-down transformer to connected loads.',
    iecRef: 'Per IEC 60038 (Standard Voltages) & IEC 60364-1',
    realExample: 'In modern European and Asian residential grids, standard system voltage is 230V single-phase / 400V 3-phase 50Hz, while heavy mining grids operate at 690V AC.',
    rule: 'System voltage must never exceed the rated insulation voltage of the protective device (Un ≤ Un_fuse).'
  },
  fuseVoltageRating: {
    title: 'Fuse Rated Insulation Voltage (Un_fuse)',
    plainEnglish: 'The maximum AC voltage for which the fuse cartridge is physically designed to prevent electric arc restrike after the internal element melts and turns into quartz glass (fulgurite).',
    iecRef: 'Per IEC 60269-1 Clause 5.1 & Clause 8.5',
    realExample: 'Using a 400V rated fuse on a 690V industrial crane feeder will cause the recovery voltage to spark across the melted gap, exploding the ceramic cartridge.',
    rule: 'If System Voltage > Fuse Voltage Rating, recovery voltage causes catastrophic continuous plasma restrike.'
  },
  breakingCapacity: {
    title: 'Rated Breaking Capacity (I₁ / Icu)',
    plainEnglish: 'The maximum prospective symmetrical short-circuit current that the protective device can safely interrupt without rupturing, catching fire, or sustaining external arcing.',
    iecRef: 'Per IEC 60269-1 Clause 5.5 & IEC 60947-2 Clause 4.3.5',
    realExample: 'At a 1500kVA factory substation busbar, prospective fault current reaches 42kA; we install 120kA high-performance NH fuses to guarantee absolute rupture safety.',
    rule: 'The device breaking capacity must strictly exceed the maximum prospective short-circuit current at its installation point (Icu ≥ Ik).'
  },
  loadCurrent: {
    title: 'Continuous Feeder Load Current (Ib)',
    plainEnglish: 'The actual steady-state electrical current drawn by connected downstream appliances, machinery, and lighting during continuous duty.',
    iecRef: 'Per IEC 60364-4-43 Clause 433.1',
    realExample: 'A commercial kitchen with three 3.5 kW electric ovens draws a continuous steady load current Ib = 45.6A across 3 phases.',
    rule: 'Load current Ib must remain strictly below nominal breaker rating In to prevent nuisance thermal tripping.'
  },
  faultCurrent: {
    title: 'Prospective Fault Current (Ik / Isc)',
    plainEnglish: 'The theoretical maximum RMS current that flows through the system if an accidental zero-resistance short-circuit occurs between live conductors or phase-to-neutral.',
    iecRef: 'Per IEC 60909-0 & IEC 60269-1',
    realExample: 'A short circuit at a wall socket 20 meters from the panel produces Ik = 1.2 kA; a short circuit directly at the main busbar produces Ik = 25 kA.',
    rule: 'Determines whether the device operates in the thermal overload zone (< 5× In) or instantaneous electromagnetic/arcing zone (> 10× In).'
  },

  // === MCB LAB ===
  mcbCurve: {
    title: 'MCB Tripping Characteristic Curve (B / C / D)',
    plainEnglish: 'Defines the instantaneous magnetic tripping multiplier range: Type B (3-5× In) for non-inductive loads, Type C (5-10× In) for standard commercial loads, Type D (10-20× In) for high inrush inductive loads.',
    iecRef: 'Per IEC 60898-1 Clause 5.3.5 & Table 2',
    realExample: 'In a 2BHK house, we use Type B for electric baseboard heaters, Type C for LED drivers and kitchen sockets, and Type D for workshop table saws and welders.',
    rule: 'Select curve high enough to prevent nuisance tripping on motor startup, but low enough to clear earth faults under maximum loop impedance.'
  },
  mcbRating: {
    title: 'MCB Rated Current (In)',
    plainEnglish: 'The nominal current calibration of the internal thermal bimetal strip and magnetic solenoid mechanism at reference temperature (30°C).',
    iecRef: 'Per IEC 60898-1 Clause 5.2',
    realExample: 'In a residential consumer board, we install B6 (6A) for 1.0mm² lighting, C16 (16A) for 2.5mm² wall sockets, and C32 (32A) for 6mm² electric induction hobs.',
    rule: 'Must coordinate with cable thermal rating: In ≤ Iz (cable continuous current capacity).'
  },
  mcbBreakingCap: {
    title: 'MCB Short-Circuit Breaking Capacity (Icn / Icu)',
    plainEnglish: 'The maximum short-circuit current the miniature circuit breaker can interrupt safely through its de-ion arc chute without welding its silver-tungsten contacts.',
    iecRef: 'Per IEC 60898-1 (Icn for domestic) & IEC 60947-2 (Icu for commercial)',
    realExample: 'Residential consumer units require 6kA (6000A) MCBs, whereas commercial hospital distribution boards connected near transformers require 10kA or 15kA MCBs.',
    rule: 'Substation proximity determines minimum MCB breaking capacity.'
  },
  mcbPoles: {
    title: 'MCB Number of Poles (1P, 1P+N, 2P, 3P, 4P)',
    plainEnglish: 'The number of phase and neutral conductor pathways simultaneously protected or switched by the common trip bar.',
    iecRef: 'Per IEC 60364-5-53 Clause 531',
    realExample: 'In French and Italian residential panels, 1P+N (Phase protected + Neutral switched) is standard for safety; 3-phase rooftop HVAC uses 3P or 4P MCBs.',
    rule: 'TT earthing systems require 4-pole or 2-pole switching to completely isolate floating neutral potential.'
  },
  mcbAmbientTemp: {
    title: 'Ambient Reference Temperature',
    plainEnglish: 'The environmental air temperature surrounding the circuit breaker enclosure, which directly influences bimetal strip pre-deflection and continuous thermal carrying capacity.',
    iecRef: 'Per IEC 60898-1 Clause 8.1.1 (Standard reference 30°C / 40°C)',
    realExample: 'An MCB installed inside an unshaded rooftop solar combiner box at 50°C derates by ~12%, turning a 16A breaker into an effective 14.1A breaker.',
    rule: 'Apply ambient derating factors when installing in hot switchrooms or densely packed panels.'
  },

  // === MCCB LAB ===
  mccbFrame: {
    title: 'MCCB Frame Ampacity Size',
    plainEnglish: 'The physical housing size and mechanical contact assembly rating (e.g. 160A, 250A, 400A, 630A frame) that dictates maximum busbar width and internal arc chamber volume.',
    iecRef: 'Per IEC 60947-2 Clause 4.3.1',
    realExample: 'For a 200A office floor feeder, we select a 250A frame MCCB (e.g. NSX250) calibrated down to Ir = 200A using an electronic trip unit.',
    rule: 'Larger frames feature higher mechanical endurance (up to 25,000 operations) and superior short-time withstand (Icw).'
  },
  mccbIr: {
    title: 'Long-Time Overload Pick-Up Setting (Ir)',
    plainEnglish: 'The adjustable continuous current threshold setting of the electronic trip unit (L-characteristic), matching the exact cable ampacity.',
    iecRef: 'Per IEC 60947-2 Clause 4.7.1',
    realExample: 'A 250A frame MCCB protecting a 180A feeder cable has its dial set to Ir = 0.72 × In = 180A, tripping within 2 hours at 1.05× Ir and within 2 minutes at 2× Ir.',
    rule: 'Ir is set to protect the connected downstream cable from thermal insulation degradation.'
  },
  mccbIsd: {
    title: 'Short-Time Delay Pick-Up (Isd)',
    plainEnglish: 'The current threshold (S-characteristic) where the MCCB transitions from slow thermal overload timing into short-time selective delay timing (tsd).',
    iecRef: 'Per IEC 60947-2 Category B',
    realExample: 'Setting Isd = 5 × Ir (1000A on a 200A breaker) lets high motor starting inrush pass through harmlessly while catching branch short circuits.',
    rule: 'Isd must be set above downstream breaker peak instantaneous trips to achieve true series selectivity.'
  },
  mccbTsd: {
    title: 'Short-Time Delay Duration (tsd)',
    plainEnglish: 'The intentional intentional time delay (e.g. 100ms to 400ms) introduced in the upstream MCCB to allow downstream branch MCBs to clear local faults first.',
    iecRef: 'Per IEC 60947-2 Clause 4.3.5.4 & Annex A',
    realExample: 'Upstream main breaker is set to tsd = 200ms with I²t ON; a downstream C20 MCB clears a branch fault in 10ms, keeping the main breaker completely closed.',
    rule: 'Essential parameter in time-graded selectivity to prevent whole-building blackouts.'
  },
  mccbIi: {
    title: 'Instantaneous Short-Circuit Pick-Up (Ii)',
    plainEnglish: 'The high-level short-circuit trip threshold (I-characteristic) that bypasses all time delays and opens breaker contacts in < 20 milliseconds.',
    iecRef: 'Per IEC 60947-2 Clause 4.7.3',
    realExample: 'Setting Ii = 10 × In (2500A on a 250A breaker) ensures immediate magnetic blowout when a crowbar short-circuit occurs on the distribution busbar.',
    rule: 'Protects the switchboard structure from catastrophic electrodynamic crushing forces and explosive arc flash.'
  },
  mccbIg: {
    title: 'Ground Fault Pick-Up (Ig)',
    plainEnglish: 'The residual current threshold (G-characteristic) for sensing low-level arcing phase-to-ground faults that do not draw enough current to trip phase overcurrent units.',
    iecRef: 'Per IEC 60947-2 Annex B & IEC 60364-4-41',
    realExample: 'In an industrial workshop, Ig is set to 0.3 × In (75A) with tg = 0.2s to detect pinched machine cables before fire ignites.',
    rule: 'Prevents switchboard fires caused by sputtering phase-to-earth arcs.'
  },

  // === ACB LAB ===
  acbFrame: {
    title: 'ACB Frame Current Rating',
    plainEnglish: 'The heavy-duty Air Circuit Breaker physical chassis rating (e.g. 1600A, 3200A, 6300A) installed as main substation low-voltage incomers.',
    iecRef: 'Per IEC 60947-2 Category B',
    realExample: 'At a 2000 kVA 400V transformer secondary, we install a 3200A 4-pole drawout ACB equipped with motor charging and open/close coils.',
    rule: 'Category B ACBs possess high Icw withstand ratings (up to 100kA for 1s), enabling absolute master selectivity.'
  },
  acbIcw: {
    title: 'Rated Short-Time Withstand (Icw)',
    plainEnglish: 'The maximum fault current an ACB can carry for a full 1.0 second without opening or sustaining contact damage, maintaining upstream power stability.',
    iecRef: 'Per IEC 60947-2 Clause 4.3.5.4',
    realExample: 'A hospital main ACB with Icw = 65kA for 1s stays closed during a 30kA branch feeder fault, waiting for the feeder breaker to isolate the fault.',
    rule: 'Icw is the gold standard metric for master-incomer selectivity coordination.'
  },
  acbZsi: {
    title: 'Zone Selective Interlocking (ZSI)',
    plainEnglish: 'A high-speed hardwired communication bus between upstream and downstream breakers: a downstream breaker sensing a fault signals the upstream ACB to hold back.',
    iecRef: 'Per IEC 60947-2 Annex A & IEEE 1584',
    realExample: 'If a fault occurs directly on the main switchboard bus, no downstream breaker sends a restraint signal, so the main ACB trips in 50ms instead of waiting 400ms.',
    rule: 'Reduces arc flash incident energy by over 80% while preserving 100% downstream discrimination.'
  },
  acbErms: {
    title: 'Energy Reducing Maintenance Switch (ERMS)',
    plainEnglish: 'A dedicated safety switch that temporarily eliminates all time delays and sets instantaneous tripping to minimum during maintenance operations.',
    iecRef: 'Per NFPA 70E Article 130.5(C) & NEC 240.87',
    realExample: 'Before racking in an ACB or opening panel doors, an electrician flips the ERMS switch, dropping potential arc flash energy from 25 cal/cm² to 1.4 cal/cm².',
    rule: 'Mandatory worker protection system to prevent severe arc flash burn trauma.'
  },

  // === RELAY LAB (ANSI / IEC) ===
  relayCurve: {
    title: 'Relay IDMT Characteristic Curve',
    plainEnglish: 'The standardized inverse mathematical curve (Standard Inverse, Very Inverse, Extremely Inverse) governing trip speed as a function of fault current multiplier.',
    iecRef: 'Per IEC 60255-151 Clause 5.2 & IEEE C37.112',
    realExample: 'We use IEC Extremely Inverse curves for grading with upstream substation fuses, and Standard Inverse curves for general medium-voltage ring feeders.',
    rule: 'Extremely Inverse curves (t ∝ 1/I²) match the I²t heating characteristics of cables and fuses.'
  },
  relayIs: {
    title: 'Relay Current Pick-Up Setting (Is)',
    plainEnglish: 'The secondary current threshold (in Amperes or % of CT nominal) at which the numerical microprocessor relay starts timing.',
    iecRef: 'Per IEC 60255-151',
    realExample: 'With a 1000/5A CT, setting Is = 1.0 (5A secondary) means the relay initiates overcurrent timing when primary current exceeds 1000A.',
    rule: 'Set pick-up above maximum emergency load current: Is > 1.25 × I_load_max.'
  },
  relayTms: {
    title: 'Time Multiplier Setting (TMS / TDS)',
    plainEnglish: 'The calibration dial setting (typically 0.05 to 1.0) that shifts the entire inverse-time operating curve vertically along the time axis.',
    iecRef: 'Per IEC 60255-151 Clause 5.2.2',
    realExample: 'On an 11kV radial line, we set the downstream feeder relay at TMS = 0.12 (trips in 240ms) and the upstream substation incomer at TMS = 0.30 (trips in 540ms), creating a 300ms safety grading margin.',
    rule: 'Maintain at least 250ms to 300ms Coordination Time Interval (CTI) between series relays.'
  },
  relayInstantaneous: {
    title: 'Instantaneous High-Set Stage (ANSI 50)',
    plainEnglish: 'An instantaneous overcurrent element that trips the circuit breaker in < 30 milliseconds with no intentional time delay when severe close-in faults occur.',
    iecRef: 'Per IEC 60255-151 & IEEE C37.2',
    realExample: 'Set at I>> = 8 × Is (8000A on 1000A line) to immediately isolate transformer terminal short circuits without waiting for inverse time curves.',
    rule: 'Set above maximum through-fault current to prevent false tripping on downstream faults.'
  },
  relayCtRatio: {
    title: 'Current Transformer Ratio (CT Primary / Secondary)',
    plainEnglish: 'The magnetic transformation ratio (e.g. 500/5A or 1000/1A) that steps down high primary power line currents to safe instrumentation levels for relay measurement.',
    iecRef: 'Per IEC 61869-2 Clause 5.2',
    realExample: 'On an 11kV 10MVA line (525A full load), we install 600/5A Class 5P20 protection CTs with a 20VA burden capability.',
    rule: 'Protection CTs must not saturate during maximum short circuits (rated 5P20 accuracy limit factor).'
  },

  // === CABLE LAB ===
  cableSize: {
    title: 'Conductor Cross-Sectional Area (mm²)',
    plainEnglish: 'The total metallic copper or aluminum cross-sectional conductor area, determining continuous current capacity, voltage drop, and short-circuit thermal withstand.',
    iecRef: 'Per IEC 60228 & IEC 60364-5-52',
    realExample: 'In domestic wiring: 1.5mm² for lighting, 2.5mm² for power sockets, 6mm² for electric cookers, 16mm² for main sub-mains, and 240mm² for main transformer feeders.',
    rule: 'Sizing must satisfy three criteria: Ib ≤ In ≤ Iz (ampacity), ΔV ≤ 3-5% (voltage drop), and S ≥ √(I²t)/k (adiabatic withstand).'
  },
  cableInsulation: {
    title: 'Cable Insulation Material (PVC / XLPE / EPR)',
    plainEnglish: 'The dielectric synthetic polymer jacket surrounding conductors, defining maximum continuous operating temperature (70°C for PVC, 90°C for XLPE/EPR) and short-circuit withstand (160°C vs 250°C).',
    iecRef: 'Per IEC 60502-1 & IEC 60364-5-52 Table A.52.1',
    realExample: 'Modern industrial buildings use XLPE (Cross-linked Polyethylene) because its 90°C rating allows ~25% higher ampacity than older 70°C PVC cables.',
    rule: 'XLPE cables possess k = 143 for adiabatic equation, whereas PVC has k = 115.'
  },
  cableLength: {
    title: 'Feeder Cable Route Length (Meters)',
    plainEnglish: 'The one-way physical route distance from the distribution board to the load, directly impacting total circuit resistance, voltage drop, and earth fault loop impedance.',
    iecRef: 'Per IEC 60364-5-52 Clause 525',
    realExample: 'A 50-meter cable run to an outdoor parking lot lighting pole experiences high voltage drop, requiring upsizing from 2.5mm² to 4.0mm² to keep voltage drop under 3%.',
    rule: 'Long cable runs reduce short-circuit current, potentially preventing magnetic MCB tripping and requiring RCD/RCBO protection.'
  },
  cableInstallation: {
    title: 'Installation Method (Reference Methods A-G)',
    plainEnglish: 'The physical routing environment (conduit in insulated wall, perforated cable tray, direct buried, underground duct) that determines heat dissipation to surrounding air/soil.',
    iecRef: 'Per IEC 60364-5-52 Table 52.2 & Table B.52.1',
    realExample: 'A 10mm² cable clipped direct to wall (Method C) carries 63A; enclosed in thermal insulation inside a drywall (Method A1), it derates to only 43A.',
    rule: 'Always apply the correct reference installation derating factor to prevent insulation overheating.'
  },

  // === RCD LAB ===
  rcdType: {
    title: 'RCD Operating Type (AC / A / F / B)',
    plainEnglish: 'Defines the waveform sensitivity of the residual current device: Type AC (pure 50Hz AC), Type A (pulsating DC), Type F (composite frequencies), Type B (smooth pure DC).',
    iecRef: 'Per IEC 61008-1 & IEC 62423',
    realExample: 'In homes with EV chargers or solar inverters, we install Type B or Type A-EV RCDs to prevent smooth DC fault currents from blinding the core transformer.',
    rule: 'Type AC RCDs are obsolete for modern electronics with rectifiers; Type A is standard minimum.'
  },
  rcdIdn: {
    title: 'Rated Residual Operating Sensitivity (IΔn)',
    plainEnglish: 'The differential earth leakage current threshold that triggers rapid disconnection within 40 to 300 milliseconds.',
    iecRef: 'Per IEC 61008-1 Clause 5.2.3 & IEC 60364-4-41',
    realExample: 'We use 30mA RCDs for human touch shock protection in bathrooms and sockets; 300mA RCDs at main panels for electrical fire prevention.',
    rule: 'Human life safety requires IΔn ≤ 30mA with instantaneous clearing time ≤ 40ms at 5× IΔn.'
  },
  rcdTimeDelay: {
    title: 'RCD Time Characteristics (General vs Selective Type S)',
    plainEnglish: 'General RCDs trip instantaneously (< 40ms); Selective Type S RCDs incorporate an intentional 130ms to 500ms delay to coordinate with downstream branch RCDs.',
    iecRef: 'Per IEC 61008-1 Clause 5.3.8 (Type S)',
    realExample: 'A 300mA Type S RCD is installed at the main meter box; if an iron leaks 40mA in a bedroom, only the local 30mA instantaneous RCD trips.',
    rule: 'Use Selective Type S upstream to achieve total RCD selectivity without cutting power to the entire house.'
  },

  // === ARC FLASH LAB ===
  workingDistance: {
    title: 'Arc Flash Working Distance',
    plainEnglish: 'The distance between the worker\'s face and torso and the energized electrical arc source (typically 455mm / 18 inches for low-voltage panelboards).',
    iecRef: 'Per IEEE 1584-2018 Clause 4.2 & NFPA 70E Article 130.5',
    realExample: 'When testing voltage on a 480V motor control center, the technician stands at a 455mm working distance; incident energy drops by the inverse square law further away.',
    rule: 'Incident energy E decreases exponentially as distance increases: E ∝ 1 / (Distance)^x.'
  },
  clearingTime: {
    title: 'Protective Device Arc Clearing Time',
    plainEnglish: 'The total duration in seconds from arc initiation until the upstream circuit breaker or fuse fully quenches the electrical plasma arc.',
    iecRef: 'Per IEEE 1584-2018 Clause 4.3 & NFPA 70E',
    realExample: 'Reducing breaker clearing time from 0.50s to 0.08s (using fast optical sensors or ZSI) reduces arc flash blast energy from 22.4 cal/cm² (Category 4) to 3.6 cal/cm² (Category 1).',
    rule: 'Incident energy is directly linear to fault clearing duration (E ∝ t).'
  },
  electrodeConfig: {
    title: 'Electrode Configuration (VCB, VCBB, HCB, VOA, HOA)',
    plainEnglish: 'The physical orientation and spatial geometry of conductors in the switchboard enclosure (vertical vs horizontal rods pointing at the worker).',
    iecRef: 'Per IEEE 1584-2018 Clause 4.2',
    realExample: 'Horizontal conductors pointing outwards (HCB / HOA) blow the plasma fireball directly into the technician\'s chest, generating up to 3× higher incident energy than vertical rods (VCB).',
    rule: 'Horizontal box configurations (HCBB/HOA) represent the worst-case arc flash hazard.'
  },

  // === TRANSFORMER LAB ===
  transformerMva: {
    title: 'Transformer Apparent Power Rating (kVA / MVA)',
    plainEnglish: 'The maximum continuous apparent power the transformer windings can deliver without exceeding internal oil and paper insulation temperature rise limits.',
    iecRef: 'Per IEC 60076-1 Clause 4',
    realExample: 'A standard shopping mall distribution substation uses a 1600 kVA 11kV/400V Cast Resin Dry-Type or Oil-Immersed transformer.',
    rule: 'Full load secondary current: FLC = (kVA × 1000) / (√3 × 400V) = 2309 Amperes.'
  },
  percentZ: {
    title: 'Transformer Short-Circuit Impedance (%Z / Uk%)',
    plainEnglish: 'The percentage of rated primary voltage required to circulate rated full-load current through the short-circuited secondary terminals.',
    iecRef: 'Per IEC 60076-5 Clause 4',
    realExample: 'A 1000 kVA transformer with Uk = 5.0% limits prospective secondary fault current to exactly 100 / 5 = 20 times its full-load current (28.8 kA).',
    rule: 'Higher %Z reduces secondary short-circuit levels but increases full-load voltage drop.'
  },
  vectorGroup: {
    title: 'Transformer Vector Group & Phase Shift',
    plainEnglish: 'Standardized nomenclature (e.g. Dyn11, Dyn5, Ynd1) describing primary/secondary winding topologies and angular phase displacement in clock multiples of 30°.',
    iecRef: 'Per IEC 60076-1 Clause 6',
    realExample: 'Dyn11 (Delta HV / Star LV with neutral, LV lags HV by 30°) is the universal standard for distribution substations, trapping 3rd harmonics in the delta primary.',
    rule: 'Transformers connected in parallel must possess identical vector groups to prevent massive circulating fault currents.'
  },

  // === MOTOR LAB ===
  motorStartingMethod: {
    title: 'Induction Motor Starting Method',
    plainEnglish: 'The electrical topology used to accelerate an AC motor from standstill: Direct-On-Line (DOL), Star-Delta (2-step), Soft Starter (thyristor voltage ramp), or VFD (variable frequency).',
    iecRef: 'Per IEC 60947-4-1 & IEC 60947-4-2',
    realExample: 'A 45 kW water pump uses Star-Delta to reduce starting current from 6× to 2× FLC, or a Soft-Starter to eliminate water hammer shockwaves.',
    rule: 'Star-Delta reduces starting torque to 1/3, which is unsuitable for high-inertia conveyor loads.'
  },

  // === SHORT CIRCUIT LAB ===
  gridMva: {
    title: 'Upstream Utility Grid Short-Circuit Level (MVA / kA)',
    plainEnglish: 'The equivalent prospective fault capacity delivered by the high-voltage transmission grid at the point of common coupling (PCC).',
    iecRef: 'Per IEC 60909-0 Clause 3.2',
    realExample: 'A typical 33kV utility grid connection has an upstream short-circuit capacity of 500 MVA to 1000 MVA, representing the infinite bus strength.',
    rule: 'Calculates the upstream system Thevenin source impedance: Z_grid = (c · U²_n) / S"k_grid.'
  },

  // === LOAD FLOW LAB ===
  loadPower: {
    title: 'Feeder Active & Reactive Load (P & Q)',
    plainEnglish: 'The active power (Megawatts / kW) and reactive power (MVAR / kVAR) demanded by end-user equipment, determining transmission line current and voltage drop.',
    iecRef: 'Per IEC 60364-5-52 & IEEE 399 (Brown Book)',
    realExample: 'A factory drawing 500 kW at 0.70 lagging power factor requires 510 kVAR of inductive reactive power, causing severe line voltage sag.',
    rule: 'Adding power factor correction shunt capacitors reduces reactive power flow and raises bus voltage toward 1.0 per-unit.'
  }
};
