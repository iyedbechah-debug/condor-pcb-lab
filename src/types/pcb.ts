export type VerificationStatus = 'confirmed' | 'inferred' | 'unknown';

export type ModuleId =
  | 'overview'
  | 'photos'
  | 'components'
  | 'mcu'
  | 'connections'
  | 'schematic'
  | 'layout'
  | 'simulator'
  | 'kicad'
  | 'docs';

export interface VerifiableField<T = string> {
  value: T;
  status: VerificationStatus;
  source: string;
  notes?: string;
}

export interface BoardIdentity {
  manufacturer: VerifiableField;
  machineModel: VerifiableField;
  pcbReference: VerifiableField;
  pcbSubMarking: VerifiableField;
  pcbRevision: VerifiableField;
  pcbDateLotCode: VerifiableField;
  qcSticker: VerifiableField;
  mainMcu: VerifiableField;
  mcuLotCode: VerifiableField;
  pcbDimensionsMm: {
    widthMm: number | null;
    heightMm: number | null;
    thicknessMm: number | null;
    status: VerificationStatus;
    notes: string;
  };
  safetyNotice: string;
}

export interface PcbPhoto {
  id: string;
  title: string;
  side: 'component' | 'control' | 'macro';
  filename: string;
  defaultRotation: 0 | 90 | 180 | 270;
  description: string;
  keyVisibleMarkings: string[];
}

export interface PhotoAnnotation {
  id: string;
  photoId: string;
  xPercent: number;
  yPercent: number;
  label: string;
  category: 'mcu' | 'ic' | 'connector' | 'power' | 'ui' | 'passive' | 'testpoint' | 'silkscreen';
  status: VerificationStatus;
  details: string;
  source: string;
  userCreated?: boolean;
}

export type ComponentCategory =
  | 'mcu'
  | 'ic'
  | 'display'
  | 'switch'
  | 'relay'
  | 'triac_power'
  | 'connector'
  | 'passive'
  | 'protection'
  | 'magnetics'
  | 'testpoint';

export interface PcbComponent {
  id: string;
  designator: string;
  name: string;
  category: ComponentCategory;
  side: 'component' | 'control' | 'both';
  packageType: VerifiableField;
  partNumber: VerifiableField;
  valueOrRating: VerifiableField;
  visibleMarkings: string;
  role: VerifiableField;
  populated: 'yes' | 'unpopulated' | 'partial';
  measurementNotes: string;
}

export interface McuPinInfo {
  pinNumber: number;
  side: 'left' | 'bottom' | 'right' | 'top';
  datasheetSymbol: string;
  datasheetFunction: string;
  datasheetStatus: VerificationStatus;
  daewooRefFunction: string | null;
  condorObservedSignal: string;
  condorTestPoint: string;
  condorStatus: VerificationStatus;
  measurementNotes: string;
}

export interface PcbConnection {
  id: string;
  netName: string;
  fromNode: string;
  toNode: string;
  subsystem: 'power' | 'ui' | 'valves_pump' | 'motor_heater' | 'sensors' | 'mcu_service' | 'unknown';
  signalType: 'power' | 'analog_in' | 'digital_in' | 'digital_out' | 'triac_gate' | 'relay_coil' | 'bus' | 'unknown';
  status: VerificationStatus;
  evidence: string;
  continuityOhms: string;
  notes: string;
}

export interface SchematicSymbol {
  id: string;
  ref: string;
  label: string;
  kind: 'mcu' | 'connector' | 'relay' | 'triac' | 'display' | 'switch' | 'ic' | 'power' | 'resistor' | 'capacitor' | 'varistor';
  x: number;
  y: number;
  status: VerificationStatus;
  value: string;
  pins: string[];
}

export interface SchematicWire {
  id: string;
  fromSymbolId: string;
  fromPin: string;
  toSymbolId: string;
  toPin: string;
  netName: string;
  status: VerificationStatus;
  notes?: string;
}

export interface LayoutFootprint {
  id: string;
  ref: string;
  label: string;
  layer: 'top' | 'bottom';
  /** Normalized 0..100 coordinates across the board rectangle */
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  rotationDeg: number;
  footprintName: string;
  status: VerificationStatus;
  zone: string;
}

export interface ReportMetadata {
  institution: string;
  program: string;
  students: string;
  instructor: string;
  academicYear: string;
  dateLabel: string;
}

export interface CondorLabState {
  boardIdentity: BoardIdentity;
  annotations: PhotoAnnotation[];
  components: PcbComponent[];
  mcuPins: McuPinInfo[];
  connections: PcbConnection[];
  schematicSymbols: SchematicSymbol[];
  schematicWires: SchematicWire[];
  layoutFootprints: LayoutFootprint[];
  reportMetadata: ReportMetadata;
}
