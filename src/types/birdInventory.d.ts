import type dayjs from "dayjs";

export interface BirdInventoryFormData {
  id?: string | number;
  date: string | dayjs;
  batchNo: number | string;
  boxCount: number | string;
  birdsPerBoxCount: number | string;
  totalBirdCount: number | string;
  birdsArrivedCount: number | string;
  boxMortalityCount: number | string;
  disabledBirdCount: number | string;
  weakBirdCount: number | string;
  shortBirdCount?: number | string;
  excessBirdCount: number | string;
  housedBirdCount: number | string;
}
