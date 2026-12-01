export type LanguageCode = 'en' | 'mr' | 'hi';
export type ThemeMode = 'light' | 'dark';

export type UserRoleId =
  | 'farmer'
  | 'vet_ldo'
  | 'talathi'
  | 'gram_sevak'
  | 'camp_operator'
  | 'camp_supervisor'
  | 'water_supplier'
  | 'tanker_driver'
  | 'fodder_supplier'
  | 'taluka_vet'
  | 'flying_squad'
  | 'tahsildar'
  | 'daho'
  | 'collector'
  | 'divisional_commissioner'
  | 'state_commissioner'
  | 'finance_verifier'
  | 'sanction_officer'
  | 'payment_operator'
  | 'system_admin'
  | 'auditor'
  | 'public_viewer';

export interface DemoUser {
  id: string;
  roleId: UserRoleId;
  name: string;
  roleTitle: string;
  department: string;
  scopeLevel: 'State' | 'Division' | 'District' | 'Taluka' | 'Village' | 'Camp' | 'Public' | 'Household';
  scopeLabel: string;
  districtId?: string;
  talukaId?: string;
  campId?: string;
  farmerId?: string;
  badgeCode: string;
  description: string;
}

export interface District {
  id: string;
  name: string;
  marathiName: string;
  division: string;
  droughtSeverity: 'SEVERE' | 'MODERATE' | 'WATCH';
  activeCampsTarget: number;
  latPct: number;
  lngPct: number;
}

export interface Taluka {
  id: string;
  districtId: string;
  name: string;
  marathiName: string;
}

export interface Village {
  id: string;
  talukaId: string;
  districtId: string;
  name: string;
  marathiName: string;
}

export interface Farmer {
  id: string;
  name: string;
  marathiName: string;
  maskedIdRef: string; // Fictional masked ID e.g., DEMO-ID-XXXX-4812
  phoneMasked: string; // Fictional masked phone e.g., +91-98XXX-XX210
  districtId: string;
  talukaId: string;
  villageId: string;
  landHoldingAcres: number;
  householdSize: number;
  category: 'SMALL_MARGINAL' | 'MEDIUM' | 'LANDLESS_LIVESTOCK';
  kycDemoStatus: 'VERIFIED_DEMO' | 'PENDING_REVIEW';
}

export type AnimalSpecies = 'COW' | 'BUFFALO' | 'CALF' | 'BULLOCK';
export type AnimalStatus = 'ADMITTED' | 'PENDING_ADMISSION' | 'ISOLATION' | 'DISCHARGED' | 'DECEASED';

export interface VetRecord {
  id: string;
  date: string;
  vetName: string;
  type: 'EXAMINATION' | 'VACCINATION' | 'TREATMENT' | 'HEALTH_CERTIFICATE' | 'MORTALITY_VERIFICATION';
  findings: string;
  treatmentNote: string;
}

export interface Animal {
  id: string;
  tagNumber: string; // Fictional 12-digit demo tag
  farmerId: string;
  campId: string;
  species: AnimalSpecies;
  breed: string;
  ageYears: number;
  sex: 'F' | 'M';
  weightKg: number;
  category: 'LARGE_ANIMAL' | 'SMALL_CALF';
  status: AnimalStatus;
  admissionDate?: string;
  welfareAlert?: string;
  vetRecords: VetRecord[];
}

export type ApplicationStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'INFO_REQUESTED'
  | 'APPROVED'
  | 'REJECTED';

export interface ApplicationReviewEvent {
  date: string;
  actor: string;
  role: string;
  action: string;
  note: string;
}

export interface FarmerApplication {
  id: string;
  farmerId: string;
  districtId: string;
  talukaId: string;
  villageId: string;
  preferredCampId: string;
  animalCount: number;
  animalIds: string[];
  submittedAt: string;
  status: ApplicationStatus;
  reason?: string;
  residenceVerified: boolean;
  ownershipVerified: boolean;
  eligibilityException?: string;
  history: ApplicationReviewEvent[];
}

export type CampStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'INSPECTED'
  | 'RECOMMENDED'
  | 'SANCTIONED'
  | 'ACTIVE'
  | 'SUSPENDED'
  | 'CLOSED';

export interface ReliefCamp {
  id: string;
  code: string;
  name: string;
  marathiName: string;
  districtId: string;
  talukaId: string;
  villageId: string;
  status: CampStatus;
  capacityAnimals: number;
  operatorName: string;
  supervisorName: string;
  vetOfficerName: string;
  publicContactPlaceholder: string;
  hasShadeShed: boolean;
  hasWaterTrough: boolean;
  hasVetKit: boolean;
  hasCctvDemo: boolean;
  establishedDate: string;
}

export type AttendanceSession = 'MORNING' | 'EVENING';
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'CORRECTION_REQUESTED' | 'VERIFIED';

export interface AttendanceRecord {
  id: string;
  date: string;
  session: AttendanceSession;
  campId: string;
  animalId: string;
  farmerId: string;
  method: 'QR_SIMULATION' | 'MANUAL';
  status: AttendanceStatus;
  recordedBy: string;
  recordedAt: string;
  lateFlag?: boolean;
  duplicateFlag?: boolean;
  correctionReason?: string;
}

export type FodderType = 'DRY_FODDER' | 'GREEN_FODDER' | 'CONCENTRATE';

export interface FodderStock {
  id: string;
  campId: string;
  fodderType: FodderType;
  unit: 'KG';
  availableKg: number;
  reservedKg: number;
  issuedKg: number;
  spoiledKg: number;
  transferredKg: number;
  dailyConsumptionEstKg: number;
  lastUpdated: string;
}

export interface FodderLedgerEntry {
  id: string;
  campId: string;
  fodderType: FodderType;
  action: 'GOODS_RECEIPT' | 'ISSUE' | 'TRANSFER_OUT' | 'TRANSFER_IN' | 'SPOILAGE' | 'ADJUSTMENT';
  quantityKg: number;
  balanceAfterKg: number;
  reference: string;
  actor: string;
  timestamp: string;
}

export type DeliveryConfirmationStatus =
  | 'PENDING_CONFIRMATION'
  | 'FULLY_RECEIVED'
  | 'PARTIALLY_RECEIVED'
  | 'NOT_RECEIVED'
  | 'POOR_QUALITY';

export interface FodderDistribution {
  id: string;
  campId: string;
  farmerId: string;
  date: string;
  fodderType: FodderType;
  entitledKg: number;
  issuedKg: number;
  actualReceivedKg?: number;
  confirmationStatus: DeliveryConfirmationStatus;
  disputeNote?: string;
  linkedGrievanceId?: string;
  issuedBy: string;
}

export interface WaterTanker {
  id: string;
  vehicleNumber: string; // Fictional e.g., MH-25-DEMO-402
  capacityLitres: number;
  supplierName: string;
  driverName: string;
  status: 'AVAILABLE' | 'ON_TRIP' | 'MAINTENANCE';
}

export type WaterTripStatus =
  | 'SUBMITTED'
  | 'APPROVED'
  | 'ASSIGNED'
  | 'DISPATCHED'
  | 'ARRIVED'
  | 'UNLOADED'
  | 'RECEIPT_VERIFIED'
  | 'CLOSED'
  | 'DISPUTED'
  | 'CANCELLED';

export interface WaterTrip {
  id: string;
  campId: string;
  districtId: string;
  tankerId?: string;
  sourceName: string;
  requestedLitres: number;
  dispatchedLitres: number;
  actualDeliveredLitres?: number;
  status: WaterTripStatus;
  scheduledEta: string;
  isDelayed: boolean;
  progressPct: number; // Simulated 0-100
  qualityPassed?: boolean;
  farmerAdequacyFeedback?: 'ADEQUATE' | 'INSUFFICIENT' | 'PENDING';
  disputeReason?: string;
  createdAt: string;
}

export type GrievanceStatus =
  | 'SUBMITTED'
  | 'ACKNOWLEDGED'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'RESOLVED'
  | 'CLOSED'
  | 'REOPENED';

export type GrievanceSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export interface Grievance {
  id: string;
  farmerId: string;
  campId: string;
  districtId: string;
  category: 'FODDER_QUALITY' | 'FODDER_SHORTAGE' | 'WATER_SHORTAGE' | 'VETERINARY_CARE' | 'CAMP_FACILITY' | 'RECORD_CORRECTION';
  severity: GrievanceSeverity;
  status: GrievanceStatus;
  title: string;
  description: string;
  marathiNote?: string;
  voiceNoteDemoRef?: string;
  assignedTo?: string;
  slaDueDate: string;
  isOverdue: boolean;
  createdAt: string;
  resolutionNotes?: string;
  linkedDistributionId?: string;
  timeline: { date: string; status: string; note: string; actor: string }[];
}

export interface Inspection {
  id: string;
  campId: string;
  districtId: string;
  inspectorName: string;
  scheduledDate: string;
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'SUBMITTED' | 'FOLLOW_UP_REQUIRED' | 'CLOSED';
  independentPhysicalCount?: number;
  systemExpectedCount: number;
  countSubmitted: boolean; // Controls blind count reveal!
  fodderStockVerifiedOk?: boolean;
  waterSupplyVerifiedOk?: boolean;
  cctvOperational?: boolean;
  discrepancyNote?: string;
  recommendation?: string;
  amendments: { date: string; note: string; actor: string }[];
}

export type ClaimStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'OPERATIONAL_VERIFIED'
  | 'ELIGIBILITY_VERIFIED'
  | 'SANCTIONED'
  | 'PAYMENT_PENDING'
  | 'PAID'
  | 'PAYMENT_FAILED'
  | 'RETURNED'
  | 'REJECTED';

export interface Claim {
  id: string;
  campId: string;
  districtId: string;
  periodLabel: string;
  policyVersion: string;
  eligibleLargeAnimalDays: number;
  eligibleCalfDays: number;
  rateLargePaise: number; // Integer paise for deterministic currency math
  rateCalfPaise: number;
  adjustmentPaise: number;
  claimedAmountPaise: number;
  verifiedAmountPaise: number;
  sanctionedAmountPaise: number;
  paidAmountPaise: number;
  status: ClaimStatus;
  attendanceEvidenceSummary: string;
  makerName: string;
  checkerName?: string;
  sanctionOfficerName?: string;
  paymentRefDemo?: string;
  failureReason?: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO' | 'SUCCESS';
  timestamp: string;
  read: boolean;
  targetRoute?: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  module: string;
  action: string;
  entityId: string;
  summary: string;
}

export interface PolicyConfig {
  id: string;
  version: string;
  effectiveFrom: string;
  largeAnimalDryFodderKgPerDay: number;
  calfDryFodderKgPerDay: number;
  largeAnimalRatePaisePerDay: number;
  calfRatePaisePerDay: number;
  lowStockThresholdDays: number;
  grievanceSlaHours: number;
  updatedBy: string;
  note: string;
}

export interface MahaJeevanDataset {
  version: string;
  districts: District[];
  talukas: Taluka[];
  villages: Village[];
  farmers: Farmer[];
  animals: Animal[];
  camps: ReliefCamp[];
  applications: FarmerApplication[];
  attendance: AttendanceRecord[];
  fodderStock: FodderStock[];
  fodderLedger: FodderLedgerEntry[];
  fodderDistributions: FodderDistribution[];
  waterTankers: WaterTanker[];
  waterTrips: WaterTrip[];
  grievances: Grievance[];
  inspections: Inspection[];
  claims: Claim[];
  notifications: AppNotification[];
  auditEvents: AuditEvent[];
  demoUsers: DemoUser[];
  policies: PolicyConfig[];
}
