import { DashboardRepository } from "../repositories/dashboard.repository";

export class DashboardService {
  static async getOverview(userId: string) {
    return DashboardRepository.getTelemetry(userId);
  }
}
