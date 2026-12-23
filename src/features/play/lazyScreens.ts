import { lazy } from "react";

// Heavy screens load only when opened, so the main screen does not carry them.
export const MapTab = lazy(() => import("@/features/travel/MapTab").then(m => ({ default: m.MapTab })));
export const CareerTab = lazy(() => import("@/features/career/CareerTab").then(m => ({ default: m.CareerTab })));
export const DocumentsTab = lazy(() => import("@/features/travel/Travel").then(m => ({ default: m.DocumentsTab })));
export const AssetsTab = lazy(() => import("@/features/property/AssetsTab").then(m => ({ default: m.AssetsTab })));
export const Shopping = lazy(() => import("@/features/property/Shopping").then(m => ({ default: m.Shopping })));
export const Cruise = lazy(() => import("@/features/travel/Cruise").then(m => ({ default: m.Cruise })));
export const Activities = lazy(() => import("@/features/finance/Activities").then(m => ({ default: m.Activities })));
export const FamilyTab = lazy(() => import("@/features/relationships/FamilyTab").then(m => ({ default: m.FamilyTab })));
export const RelationsTab = lazy(() => import("@/features/relationships/RelationsTab").then(m => ({ default: m.RelationsTab })));
export const Procedures = lazy(() => import("@/features/profile/Procedures").then(m => ({ default: m.Procedures })));
export const LifeHistory = lazy(() => import("@/features/profile/History").then(m => ({ default: m.LifeHistory })));
export const RealEstate = lazy(() => import("@/features/property/Estates").then(m => ({ default: m.RealEstate })));
export const Payroll = lazy(() => import("@/features/property/Estates").then(m => ({ default: m.Payroll })));
export const School = lazy(() => import("@/features/education/School").then(m => ({ default: m.School })));
export const SkillsTab = lazy(() => import("@/features/explore/SkillsTab").then(m => ({ default: m.SkillsTab })));
export const ExploreShell = lazy(() => import("@/features/explore/ExploreShell").then(m => ({ default: m.ExploreShell })));
