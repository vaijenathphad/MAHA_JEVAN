import districts from './districts.json';
import talukas from './talukas.json';
import villages from './villages.json';
import farmers from './farmers.json';
import animals from './animals.json';
import camps from './camps.json';
import applications from './applications.json';
import attendance from './attendance.json';
import fodderStock from './fodder-stock.json';
import fodderLedger from './fodder-ledger.json';
import fodderDistributions from './fodder-distributions.json';
import waterTankers from './water-tankers.json';
import waterTrips from './water-trips.json';
import grievances from './grievances.json';
import inspections from './inspections.json';
import claims from './claims.json';
import notifications from './notifications.json';
import auditEvents from './audit-events.json';
import demoUsers from './demo-users.json';
import policies from './policies.json';
import type { MahaJeevanDataset } from '@/types';

export const SEED_DATASET: MahaJeevanDataset = {
  version: '1.0.0-demo',
  districts: districts as MahaJeevanDataset['districts'],
  talukas: talukas as MahaJeevanDataset['talukas'],
  villages: villages as MahaJeevanDataset['villages'],
  farmers: farmers as MahaJeevanDataset['farmers'],
  animals: animals as MahaJeevanDataset['animals'],
  camps: camps as MahaJeevanDataset['camps'],
  applications: applications as MahaJeevanDataset['applications'],
  attendance: attendance as MahaJeevanDataset['attendance'],
  fodderStock: fodderStock as MahaJeevanDataset['fodderStock'],
  fodderLedger: fodderLedger as MahaJeevanDataset['fodderLedger'],
  fodderDistributions: fodderDistributions as MahaJeevanDataset['fodderDistributions'],
  waterTankers: waterTankers as MahaJeevanDataset['waterTankers'],
  waterTrips: waterTrips as MahaJeevanDataset['waterTrips'],
  grievances: grievances as MahaJeevanDataset['grievances'],
  inspections: inspections as MahaJeevanDataset['inspections'],
  claims: claims as MahaJeevanDataset['claims'],
  notifications: notifications as MahaJeevanDataset['notifications'],
  auditEvents: auditEvents as MahaJeevanDataset['auditEvents'],
  demoUsers: demoUsers as MahaJeevanDataset['demoUsers'],
  policies: policies as MahaJeevanDataset['policies']
};
