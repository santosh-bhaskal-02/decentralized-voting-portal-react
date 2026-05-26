export interface FinalReport {
  id: number;
  batchId: number;
  startDate: string;
  endDate: string;
  totalBirds: number;
  birdRate: number;
  birdCost: number;
  totalBags: number;
  totalFeedKg: number;
  feedRate: number;
  feedCost: number;
  totalSoldBirds: number;
  totalBirdsWeight: number;
  avgBodyWeight: number;
  chicksCost: number;
  medicineCost: number;
  adminCost: number;
  grossProductionCost: number;
  netCostPerKg: number;
  stdCostPerKg: number;
  rearingChargesStd: number;
  productionCostIncentive: number;
  rearingChargesPerBird: number;
  totalRearingCharges: number;
  totalAmountPayable: number;
  isDeleted: boolean;
}

export interface FinalReportFormValues {
  startDate: Date;
  endDate: Date;
  batchNumber: string;

  // Bird quantities
  totalBirds: number | "";
  birdRate: number | "";
  birdCost: number;

  // Feed quantities
  totalBags: number | "";
  totalFeedKg: number;
  feedRate: number | "";
  feedCost: number;

  // Stock out
  totalSoldBirds: number | "";
  totalBirdsWeight: number | "";
  avgBodyWeight: number;

  // Batch expenses
  chicksCost: number;
  medicineCost: number | "";
  adminCost: number | "";
  grossProductionCost: number;
  netCostPerKg: number;
  stdCostPerKg: number;

  // Rearing charges
  rearingChargesStd: number;
  productionCostIncentive: number;
  rearingChargesPerBird: number;
  totalRearingCharges: number;

  // Final bill
  totalAmountPayable: number;
}
