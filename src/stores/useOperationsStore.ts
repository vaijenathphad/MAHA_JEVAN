import { defineStore } from 'pinia';
import { useDemoStore } from './useDemoStore';
import { useAuthStore } from './useAuthStore';
import type {
  Animal,
  AnimalStatus,
  ApplicationStatus,
  AttendanceSession,
  CampStatus,
  ClaimStatus,
  DeliveryConfirmationStatus,
  FodderType,
  Grievance,
  GrievanceSeverity,
  GrievanceStatus,
  PolicyConfig,
  VetRecord,
  WaterTripStatus
} from '@/types';
import { calculateClaimTotalPaise } from '@/utils/calculations';

export const useOperationsStore = defineStore('operations', () => {
  const demo = useDemoStore();
  const auth = useAuthStore();

  function actorName() {
    return auth.currentUser?.name || 'Demo User';
  }
  function actorRole() {
    return auth.currentUser?.roleTitle || 'Demo Role';
  }

  // 1. Applications
  function submitApplication(payload: {
    farmerId: string;
    preferredCampId: string;
    animalCount: number;
    note?: string;
  }) {
    const farmer = demo.dataset.farmers.find((f) => f.id === payload.farmerId);
    if (!farmer) return;
    const id = `APP-2026-${String(demo.dataset.applications.length + 1).padStart(3, '0')}`;
    demo.dataset.applications.unshift({
      id,
      farmerId: farmer.id,
      districtId: farmer.districtId,
      talukaId: farmer.talukaId,
      villageId: farmer.villageId,
      preferredCampId: payload.preferredCampId,
      animalCount: payload.animalCount,
      animalIds: [],
      submittedAt: new Date().toISOString().slice(0, 10),
      status: 'SUBMITTED',
      residenceVerified: false,
      ownershipVerified: false,
      history: [
        {
          date: new Date().toISOString().slice(0, 10),
          actor: actorName(),
          role: actorRole(),
          action: 'SUBMITTED',
          note: payload.note || `Submitted application for ${payload.animalCount} animals.`
        }
      ]
    });
    demo.persist();
    demo.addAuditEvent({
      actor: actorName(),
      role: actorRole(),
      module: 'Farmer Applications',
      action: 'SUBMIT_APPLICATION',
      entityId: id,
      summary: `Submitted camp admission application ${id} for ${payload.animalCount} animals.`
    });
    demo.addToast(`Application ${id} submitted`, 'success');
  }

  function updateApplicationStatus(
    appId: string,
    nextStatus: ApplicationStatus,
    reason?: string,
    checks?: { residenceVerified: boolean; ownershipVerified: boolean }
  ) {
    const app = demo.dataset.applications.find((a) => a.id === appId);
    if (!app) return;
    if ((nextStatus === 'REJECTED' || nextStatus === 'INFO_REQUESTED') && !reason?.trim()) {
      demo.addToast('Reason is mandatory for rejection or information request', 'error');
      return;
    }
    app.status = nextStatus;
    if (reason) app.reason = reason;
    if (checks) {
      app.residenceVerified = checks.residenceVerified;
      app.ownershipVerified = checks.ownershipVerified;
    }
    app.history.push({
      date: new Date().toISOString().slice(0, 10),
      actor: actorName(),
      role: actorRole(),
      action: nextStatus,
      note: reason || `Status updated to ${nextStatus}.`
    });
    demo.persist();
    demo.addAuditEvent({
      actor: actorName(),
      role: actorRole(),
      module: 'Farmer Applications',
      action: `APPLICATION_${nextStatus}`,
      entityId: appId,
      summary: `Application ${appId} moved to ${nextStatus}.`
    });
    demo.addToast(`Application ${appId} marked ${nextStatus}`, 'success');
  }

  // 2. Livestock & Veterinary
  function registerAnimal(payload: {
    farmerId: string;
    campId: string;
    species: Animal['species'];
    breed: string;
    ageYears: number;
    sex: 'F' | 'M';
    weightKg: number;
  }) {
    const num = String(990011223300 + demo.dataset.animals.length + 1);
    const id = `ANM-${String(demo.dataset.animals.length + 1).padStart(2, '0')}`;
    const newAnimal: Animal = {
      id,
      tagNumber: num,
      farmerId: payload.farmerId,
      campId: payload.campId,
      species: payload.species,
      breed: payload.breed,
      ageYears: payload.ageYears,
      sex: payload.sex,
      weightKg: payload.weightKg,
      category: payload.species === 'CALF' ? 'SMALL_CALF' : 'LARGE_ANIMAL',
      status: 'PENDING_ADMISSION',
      vetRecords: []
    };
    demo.dataset.animals.unshift(newAnimal);
    demo.persist();
    demo.addAuditEvent({
      actor: actorName(),
      role: actorRole(),
      module: 'Livestock Registry',
      action: 'REGISTER_ANIMAL',
      entityId: id,
      summary: `Registered fictional tag ${num} (${payload.species}, ${payload.breed}).`
    });
    demo.addToast(`Registered animal tag ${num} (Demo)`, 'success');
  }

  function updateAnimalStatus(animalId: string, status: AnimalStatus) {
    const animal = demo.dataset.animals.find((a) => a.id === animalId);
    if (!animal) return;
    animal.status = status;
    if (status === 'ADMITTED' && !animal.admissionDate) {
      animal.admissionDate = new Date().toISOString().slice(0, 10);
    }
    demo.persist();
    demo.addAuditEvent({
      actor: actorName(),
      role: actorRole(),
      module: 'Livestock Registry',
      action: 'UPDATE_ANIMAL_STATUS',
      entityId: animalId,
      summary: `Tag ${animal.tagNumber} status changed to ${status}.`
    });
    demo.addToast(`Animal ${animal.tagNumber} updated to ${status}`, 'success');
  }

  function addVetRecord(animalId: string, record: Omit<VetRecord, 'id' | 'date' | 'vetName'>) {
    const animal = demo.dataset.animals.find((a) => a.id === animalId);
    if (!animal) return;
    const entry: VetRecord = {
      id: `VET-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      vetName: actorName(),
      ...record
    };
    animal.vetRecords.unshift(entry);
    if (record.type === 'MORTALITY_VERIFICATION') {
      animal.status = 'DECEASED';
    }
    demo.persist();
    demo.addAuditEvent({
      actor: actorName(),
      role: actorRole(),
      module: 'Veterinary Services',
      action: `VET_${record.type}`,
      entityId: animalId,
      summary: `Recorded ${record.type} for tag ${animal.tagNumber}.`
    });
    demo.addToast(`Veterinary ${record.type.toLowerCase()} recorded`, 'success');
  }

  // 3. Camps
  function transitionCampStatus(campId: string, nextStatus: CampStatus) {
    const camp = demo.dataset.camps.find((c) => c.id === campId);
    if (!camp) return;
    camp.status = nextStatus;
    demo.persist();
    demo.addAuditEvent({
      actor: actorName(),
      role: actorRole(),
      module: 'Relief Camps',
      action: 'CAMP_STATUS_TRANSITION',
      entityId: campId,
      summary: `Camp ${camp.name} transitioned to ${nextStatus}.`
    });
    demo.addToast(`${camp.name} is now ${nextStatus}`, 'success');
  }

  // 4. Attendance
  function recordAttendance(payload: {
    campId: string;
    animalId: string;
    session: AttendanceSession;
    method: 'QR_SIMULATION' | 'MANUAL';
  }) {
    const animal = demo.dataset.animals.find((a) => a.id === payload.animalId);
    if (!animal) return;
    const today = new Date().toISOString().slice(0, 10);
    const duplicate = demo.dataset.attendance.some(
      (r) =>
        r.date === today &&
        r.session === payload.session &&
        r.animalId === payload.animalId
    );
    const id = `ATT-${String(demo.dataset.attendance.length + 1).padStart(3, '0')}`;
    demo.dataset.attendance.unshift({
      id,
      date: today,
      session: payload.session,
      campId: payload.campId,
      animalId: animal.id,
      farmerId: animal.farmerId,
      method: payload.method,
      status: 'PRESENT',
      recordedBy: actorName(),
      recordedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      duplicateFlag: duplicate
    });
    demo.persist();
    demo.addAuditEvent({
      actor: actorName(),
      role: actorRole(),
      module: 'Attendance',
      action: 'RECORD_ATTENDANCE',
      entityId: id,
      summary: `Recorded ${payload.method} attendance for tag ${animal.tagNumber}${duplicate ? ' (Duplicate warning)' : ''}.`
    });
    demo.addToast(
      duplicate
        ? `Duplicate attendance warning flagged for tag ${animal.tagNumber}`
        : `Attendance recorded for tag ${animal.tagNumber}`,
      duplicate ? 'warning' : 'success'
    );
  }

  function verifyAttendance(attId: string) {
    const rec = demo.dataset.attendance.find((r) => r.id === attId);
    if (!rec) return;
    rec.status = 'VERIFIED';
    demo.persist();
    demo.addToast(`Attendance ${attId} verified`, 'success');
  }

  // 5. Fodder Inventory & Distribution
  function receiveFodderShipment(campId: string, fodderType: FodderType, quantityKg: number, reference: string) {
    if (quantityKg <= 0) return;
    let stock = demo.dataset.fodderStock.find(
      (s) => s.campId === campId && s.fodderType === fodderType
    );
    if (!stock) {
      stock = {
        id: `STK-${Date.now()}`,
        campId,
        fodderType,
        unit: 'KG',
        availableKg: 0,
        reservedKg: 0,
        issuedKg: 0,
        spoiledKg: 0,
        transferredKg: 0,
        dailyConsumptionEstKg: 400,
        lastUpdated: new Date().toISOString()
      };
      demo.dataset.fodderStock.push(stock);
    }
    stock.availableKg += quantityKg;
    stock.lastUpdated = new Date().toISOString();
    demo.dataset.fodderLedger.unshift({
      id: `FDL-${Date.now()}`,
      campId,
      fodderType,
      action: 'GOODS_RECEIPT',
      quantityKg,
      balanceAfterKg: stock.availableKg,
      reference,
      actor: actorName(),
      timestamp: new Date().toISOString()
    });
    demo.persist();
    demo.addAuditEvent({
      actor: actorName(),
      role: actorRole(),
      module: 'Fodder Inventory',
      action: 'GOODS_RECEIPT',
      entityId: campId,
      summary: `Received ${quantityKg} kg ${fodderType} (${reference}).`
    });
    demo.addToast(`Received ${quantityKg} kg ${fodderType}`, 'success');
  }

  function issueFodderToFarmer(payload: {
    campId: string;
    farmerId: string;
    fodderType: FodderType;
    entitledKg: number;
    issuedKg: number;
  }): boolean {
    const stock = demo.dataset.fodderStock.find(
      (s) => s.campId === payload.campId && s.fodderType === payload.fodderType
    );
    if (!stock || stock.availableKg < payload.issuedKg || payload.issuedKg <= 0) {
      demo.addToast('Insufficient stock — negative stock is prevented', 'error');
      return false;
    }
    stock.availableKg -= payload.issuedKg;
    stock.issuedKg += payload.issuedKg;
    stock.lastUpdated = new Date().toISOString();

    const distId = `FDS-${String(demo.dataset.fodderDistributions.length + 1).padStart(3, '0')}`;
    demo.dataset.fodderDistributions.unshift({
      id: distId,
      campId: payload.campId,
      farmerId: payload.farmerId,
      date: new Date().toISOString().slice(0, 10),
      fodderType: payload.fodderType,
      entitledKg: payload.entitledKg,
      issuedKg: payload.issuedKg,
      confirmationStatus: 'PENDING_CONFIRMATION',
      issuedBy: actorName()
    });

    demo.dataset.fodderLedger.unshift({
      id: `FDL-${Date.now()}`,
      campId: payload.campId,
      fodderType: payload.fodderType,
      action: 'ISSUE',
      quantityKg: payload.issuedKg,
      balanceAfterKg: stock.availableKg,
      reference: `Distribution ${distId}`,
      actor: actorName(),
      timestamp: new Date().toISOString()
    });
    demo.persist();
    demo.addAuditEvent({
      actor: actorName(),
      role: actorRole(),
      module: 'Fodder Distribution',
      action: 'ISSUE_FODDER',
      entityId: distId,
      summary: `Issued ${payload.issuedKg} kg ${payload.fodderType} to ${payload.farmerId}.`
    });
    demo.addToast(`Issued ${payload.issuedKg} kg fodder (${distId})`, 'success');
    return true;
  }

  function transferFodderBetweenCamps(
    fromCampId: string,
    toCampId: string,
    fodderType: FodderType,
    quantityKg: number
  ): boolean {
    if (fromCampId === toCampId || quantityKg <= 0) return false;
    const source = demo.dataset.fodderStock.find(
      (s) => s.campId === fromCampId && s.fodderType === fodderType
    );
    if (!source || source.availableKg < quantityKg) {
      demo.addToast('Insufficient source camp stock for transfer', 'error');
      return false;
    }
    source.availableKg -= quantityKg;
    source.transferredKg += quantityKg;
    source.lastUpdated = new Date().toISOString();
    demo.dataset.fodderLedger.unshift({
      id: `FDL-${Date.now()}-OUT`,
      campId: fromCampId,
      fodderType,
      action: 'TRANSFER_OUT',
      quantityKg,
      balanceAfterKg: source.availableKg,
      reference: `Transfer to ${toCampId}`,
      actor: actorName(),
      timestamp: new Date().toISOString()
    });
    receiveFodderShipment(toCampId, fodderType, quantityKg, `Transfer from ${fromCampId}`);
    return true;
  }

  function confirmFodderDelivery(
    distId: string,
    status: DeliveryConfirmationStatus,
    actualReceivedKg: number,
    disputeNote?: string
  ) {
    const dist = demo.dataset.fodderDistributions.find((d) => d.id === distId);
    if (!dist) return;
    // IMPORTANT: Never deduct stock a second time on confirmation or dispute
    dist.confirmationStatus = status;
    dist.actualReceivedKg = actualReceivedKg;
    if (disputeNote) dist.disputeNote = disputeNote;

    if (status === 'PARTIALLY_RECEIVED' || status === 'NOT_RECEIVED' || status === 'POOR_QUALITY') {
      const camp = demo.dataset.camps.find((c) => c.id === dist.campId);
      const grvId = `GRV-2026-${String(demo.dataset.grievances.length + 1).padStart(3, '0')}`;
      dist.linkedGrievanceId = grvId;
      demo.dataset.grievances.unshift({
        id: grvId,
        farmerId: dist.farmerId,
        campId: dist.campId,
        districtId: camp?.districtId || 'DIST-01',
        category: status === 'POOR_QUALITY' ? 'FODDER_QUALITY' : 'FODDER_SHORTAGE',
        severity: 'HIGH',
        status: 'SUBMITTED',
        title: `Fodder delivery dispute (${status.replace('_', ' ')})`,
        description:
          disputeNote || `Reported ${actualReceivedKg} kg received vs ${dist.issuedKg} kg issued.`,
        slaDueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
        isOverdue: false,
        createdAt: new Date().toISOString(),
        linkedDistributionId: dist.id,
        timeline: [
          {
            date: new Date().toISOString().slice(0, 16).replace('T', ' '),
            status: 'SUBMITTED',
            note: 'Auto-linked from Farmer Delivery Confirmation',
            actor: actorName()
          }
        ]
      });
      demo.addNotification({
        title: `New Fodder Dispute: ${grvId}`,
        message: `Farmer reported ${status} on distribution ${dist.id}.`,
        severity: 'WARNING',
        targetRoute: '/grievances'
      });
    }
    demo.persist();
    demo.addAuditEvent({
      actor: actorName(),
      role: actorRole(),
      module: 'Fodder Distribution',
      action: 'FARMER_CONFIRMATION',
      entityId: dist.id,
      summary: `Delivery ${dist.id} confirmed as ${status} (${actualReceivedKg} kg).`
    });
    demo.addToast(`Delivery confirmation saved (${status})`, 'success');
  }

  // 6. Water & JalDoot
  function assignTankerToTrip(tripId: string, tankerId: string) {
    const trip = demo.dataset.waterTrips.find((t) => t.id === tripId);
    const tanker = demo.dataset.waterTankers.find((k) => k.id === tankerId);
    if (!trip || !tanker) return;
    trip.tankerId = tanker.id;
    trip.dispatchedLitres = Math.min(trip.requestedLitres, tanker.capacityLitres);
    trip.status = 'ASSIGNED';
    tanker.status = 'ON_TRIP';
    demo.persist();
    demo.addAuditEvent({
      actor: actorName(),
      role: actorRole(),
      module: 'Water & JalDoot',
      action: 'ASSIGN_TANKER',
      entityId: trip.id,
      summary: `Assigned simulated tanker ${tanker.vehicleNumber} to trip ${trip.id}.`
    });
    demo.addToast(`Tanker ${tanker.vehicleNumber} assigned`, 'success');
  }

  function advanceWaterTrip(tripId: string, nextStatus: WaterTripStatus, actualLitres?: number) {
    const trip = demo.dataset.waterTrips.find((t) => t.id === tripId);
    if (!trip) return;
    trip.status = nextStatus;
    if (nextStatus === 'DISPATCHED') trip.progressPct = 45;
    if (nextStatus === 'ARRIVED') {
      trip.progressPct = 100;
      trip.isDelayed = false;
    }
    if (nextStatus === 'UNLOADED') {
      trip.actualDeliveredLitres = actualLitres ?? trip.dispatchedLitres;
    }
    if (nextStatus === 'RECEIPT_VERIFIED') {
      trip.qualityPassed = true;
      trip.actualDeliveredLitres = actualLitres ?? trip.actualDeliveredLitres ?? trip.dispatchedLitres;
      const tanker = demo.dataset.waterTankers.find((k) => k.id === trip.tankerId);
      if (tanker) tanker.status = 'AVAILABLE';
    }
    demo.persist();
    demo.addAuditEvent({
      actor: actorName(),
      role: actorRole(),
      module: 'Water & JalDoot',
      action: `TRIP_${nextStatus}`,
      entityId: trip.id,
      summary: `Simulated JalDoot trip ${trip.id} advanced to ${nextStatus}.`
    });
    demo.addToast(`Trip ${trip.id} updated to ${nextStatus}`, 'success');
  }

  function createWaterRequest(campId: string, sourceName: string, requestedLitres: number) {
    const camp = demo.dataset.camps.find((c) => c.id === campId);
    if (!camp) return;
    const id = `TRP-2026-${101 + demo.dataset.waterTrips.length}`;
    demo.dataset.waterTrips.unshift({
      id,
      campId,
      districtId: camp.districtId,
      sourceName,
      requestedLitres,
      dispatchedLitres: 0,
      status: 'APPROVED',
      scheduledEta: 'Today 04:00 PM (Est.)',
      isDelayed: false,
      progressPct: 0,
      farmerAdequacyFeedback: 'PENDING',
      createdAt: new Date().toISOString()
    });
    demo.persist();
    demo.addToast(`Water request ${id} created & approved`, 'success');
  }

  // 7. Grievances
  function submitGrievance(payload: {
    farmerId: string;
    campId: string;
    category: Grievance['category'];
    severity: GrievanceSeverity;
    title: string;
    description: string;
    marathiNote?: string;
  }) {
    const camp = demo.dataset.camps.find((c) => c.id === payload.campId);
    const id = `GRV-2026-${String(demo.dataset.grievances.length + 1).padStart(3, '0')}`;
    demo.dataset.grievances.unshift({
      id,
      farmerId: payload.farmerId,
      campId: payload.campId,
      districtId: camp?.districtId || 'DIST-01',
      category: payload.category,
      severity: payload.severity,
      status: 'SUBMITTED',
      title: payload.title,
      description: payload.description,
      marathiNote: payload.marathiNote,
      slaDueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
      isOverdue: false,
      createdAt: new Date().toISOString(),
      timeline: [
        {
          date: new Date().toISOString().slice(0, 16).replace('T', ' '),
          status: 'SUBMITTED',
          note: 'Submitted via MAHA-JEEVAN Demo Portal',
          actor: actorName()
        }
      ]
    });
    demo.persist();
    demo.addAuditEvent({
      actor: actorName(),
      role: actorRole(),
      module: 'Grievances',
      action: 'CREATE_GRIEVANCE',
      entityId: id,
      summary: `Logged grievance ${id}: ${payload.title}.`
    });
    demo.addToast(`Grievance ${id} submitted`, 'success');
  }

  function updateGrievanceStatus(
    grvId: string,
    nextStatus: GrievanceStatus,
    note: string,
    assignedTo?: string
  ) {
    const g = demo.dataset.grievances.find((x) => x.id === grvId);
    if (!g) return;
    g.status = nextStatus;
    if (assignedTo) g.assignedTo = assignedTo;
    if (nextStatus === 'RESOLVED' || nextStatus === 'CLOSED') {
      g.resolutionNotes = note;
      g.isOverdue = false;
    }
    g.timeline.push({
      date: new Date().toISOString().slice(0, 16).replace('T', ' '),
      status: nextStatus,
      note,
      actor: actorName()
    });
    demo.persist();
    demo.addAuditEvent({
      actor: actorName(),
      role: actorRole(),
      module: 'Grievances',
      action: `GRIEVANCE_${nextStatus}`,
      entityId: grvId,
      summary: `Grievance ${grvId} updated to ${nextStatus}.`
    });
    demo.addToast(`Grievance ${grvId} marked ${nextStatus}`, 'success');
  }

  // 8. Inspections (Blind count before reveal)
  function submitBlindInspectionCount(
    inspId: string,
    physicalCount: number,
    checks: {
      fodderOk: boolean;
      waterOk: boolean;
      cctvOk: boolean;
      recommendation: string;
    }
  ) {
    const insp = demo.dataset.inspections.find((i) => i.id === inspId);
    if (!insp) return;
    insp.independentPhysicalCount = physicalCount;
    insp.countSubmitted = true;
    insp.fodderStockVerifiedOk = checks.fodderOk;
    insp.waterSupplyVerifiedOk = checks.waterOk;
    insp.cctvOperational = checks.cctvOk;
    insp.recommendation = checks.recommendation;
    const diff = Math.abs(physicalCount - insp.systemExpectedCount);
    insp.status = diff > 5 ? 'FOLLOW_UP_REQUIRED' : 'SUBMITTED';
    if (diff > 5) {
      insp.discrepancyNote = `Independent count (${physicalCount}) differs from system count (${insp.systemExpectedCount}) by ${diff} animals. Requires operational reconciliation.`;
    }
    insp.amendments.push({
      date: new Date().toISOString().slice(0, 16).replace('T', ' '),
      note: `Blind physical count (${physicalCount}) submitted; system count revealed (${insp.systemExpectedCount}).`,
      actor: actorName()
    });
    demo.persist();
    demo.addAuditEvent({
      actor: actorName(),
      role: actorRole(),
      module: 'Field Inspection',
      action: 'SUBMIT_BLIND_COUNT',
      entityId: insp.id,
      summary: `Submitted physical count ${physicalCount} (System: ${insp.systemExpectedCount}).`
    });
    demo.addToast(`Inspection ${insp.id} submitted`, diff > 5 ? 'warning' : 'success');
  }

  function assignNewInspection(campId: string, inspectorName: string) {
    const camp = demo.dataset.camps.find((c) => c.id === campId);
    if (!camp) return;
    const expected = demo.dataset.animals.filter(
      (a) => a.campId === campId && a.status === 'ADMITTED'
    ).length;
    const id = `INSP-2026-0${demo.dataset.inspections.length + 1}`;
    demo.dataset.inspections.unshift({
      id,
      campId,
      districtId: camp.districtId,
      inspectorName,
      scheduledDate: new Date().toISOString().slice(0, 10),
      status: 'SCHEDULED',
      systemExpectedCount: expected,
      countSubmitted: false,
      amendments: []
    });
    demo.persist();
    demo.addToast(`Assigned inspection ${id} to ${inspectorName}`, 'success');
  }

  // 9. Claims & Finance (Deterministic paise)
  function advanceClaimStatus(claimId: string, nextStatus: ClaimStatus, note?: string) {
    const claim = demo.dataset.claims.find((c) => c.id === claimId);
    if (!claim) return;
    claim.status = nextStatus;
    claim.updatedAt = new Date().toISOString().slice(0, 10);

    const recomputed = calculateClaimTotalPaise(
      claim.eligibleLargeAnimalDays,
      claim.eligibleCalfDays,
      claim.rateLargePaise,
      claim.rateCalfPaise,
      claim.adjustmentPaise
    );

    if (nextStatus === 'ELIGIBILITY_VERIFIED') {
      claim.verifiedAmountPaise = recomputed;
      claim.checkerName = actorName();
    } else if (nextStatus === 'SANCTIONED') {
      claim.sanctionedAmountPaise = claim.verifiedAmountPaise || recomputed;
      claim.sanctionOfficerName = actorName();
    } else if (nextStatus === 'PAID') {
      claim.paidAmountPaise = claim.sanctionedAmountPaise || recomputed;
      claim.paymentRefDemo = `MOCK-PFMS-2026-${Math.floor(10000 + Math.random() * 89999)}`;
      claim.failureReason = undefined;
    } else if (nextStatus === 'PAYMENT_FAILED') {
      claim.failureReason = note || 'Simulated payment failure (Demo)';
    }

    demo.persist();
    demo.addAuditEvent({
      actor: actorName(),
      role: actorRole(),
      module: 'Claims & Finance',
      action: `CLAIM_${nextStatus}`,
      entityId: claim.id,
      summary: `Claim ${claim.id} moved to ${nextStatus}${claim.paymentRefDemo ? ` (${claim.paymentRefDemo})` : ''}.`
    });
    demo.addToast(
      nextStatus === 'PAID'
        ? `Mock payment recorded for ${claim.id} (DEMO ONLY)`
        : `Claim ${claim.id} updated to ${nextStatus}`,
      nextStatus === 'PAYMENT_FAILED' ? 'error' : 'success'
    );
  }

  // 10. Policy Configuration (Versioned)
  function createPolicyVersion(payload: Omit<PolicyConfig, 'id' | 'version' | 'effectiveFrom' | 'updatedBy'>) {
    const nextNum = demo.dataset.policies.length;
    const version = `POL-2026-v1.${nextNum}`;
    const entry: PolicyConfig = {
      id: `POL-0${nextNum + 1}`,
      version,
      effectiveFrom: new Date().toISOString().slice(0, 10),
      updatedBy: actorName(),
      ...payload
    };
    demo.dataset.policies.push(entry);
    demo.persist();
    demo.addAuditEvent({
      actor: actorName(),
      role: actorRole(),
      module: 'Policy Admin',
      action: 'PUBLISH_POLICY_VERSION',
      entityId: version,
      summary: `Published illustrative policy ${version}: ${payload.note}`
    });
    demo.addToast(`Published policy version ${version}`, 'success');
  }

  return {
    submitApplication,
    updateApplicationStatus,
    registerAnimal,
    updateAnimalStatus,
    addVetRecord,
    transitionCampStatus,
    recordAttendance,
    verifyAttendance,
    receiveFodderShipment,
    issueFodderToFarmer,
    transferFodderBetweenCamps,
    confirmFodderDelivery,
    assignTankerToTrip,
    advanceWaterTrip,
    createWaterRequest,
    submitGrievance,
    updateGrievanceStatus,
    submitBlindInspectionCount,
    assignNewInspection,
    advanceClaimStatus,
    createPolicyVersion
  };
});
