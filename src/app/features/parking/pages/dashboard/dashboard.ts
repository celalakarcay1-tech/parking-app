import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { CardModule } from "primeng/card";
import { ButtonModule } from "primeng/button";
import { TableModule } from "primeng/table";
import { TagModule } from "primeng/tag";
import { ChartModule } from "primeng/chart";
import { Parking, ParkingSlot, Vehicle } from "../../services/parking";
import { Observable, map } from "rxjs";

@Component({
  selector: "app-dashboard",
  standalone: true,
  imports: [
    CommonModule,
    CardModule,
    ButtonModule,
    TableModule,
    TagModule,
    ChartModule
  ],
  templateUrl: "./dashboard.html",
  styleUrl: "./dashboard.scss",
})
export class Dashboard implements OnInit {
  slots$!: Observable<ParkingSlot[]>;
  parkedVehicles$!: Observable<Vehicle[]>;
  
  stats: any = {
    totalSlots: 0,
    occupiedSlots: 0,
    availableSlots: 0,
    occupancyRate: 0,
    parkedVehicles: 0,
    todayTransactions: 0,
    todayRevenue: 0,
    totalRevenue: 0
  };

  occupancyChart: any;
  revenueChart: any;
  chartOptions: any;

  constructor(private parkingService: Parking) {}

  ngOnInit(): void {
    this.slots$ = this.parkingService.slots$;
    this.parkedVehicles$ = this.parkingService.vehicles$.pipe(
      map(vehicles => vehicles.filter(v => v.status === 'parked'))
    );

    this.parkingService.slots$.subscribe(() => {
      this.updateStats();
    });

    this.parkingService.vehicles$.subscribe(() => {
      this.updateStats();
    });

    this.parkingService.transactions$.subscribe(() => {
      this.updateStats();
    });

    this.initCharts();
  }

  updateStats() {
    this.stats = this.parkingService.getStats();
    this.initCharts();
  }

  initCharts() {
    const documentStyle = getComputedStyle(document.documentElement);
    const textColor = documentStyle.getPropertyValue('--text-color');
    const textColorSecondary = documentStyle.getPropertyValue('--text-color-secondary');
    const surfaceBorder = documentStyle.getPropertyValue('--surface-border');

    this.chartOptions = {
      plugins: {
        legend: {
          labels: {
            color: textColor
          }
        }
      },
      scales: {
        x: {
          ticks: {
            color: textColorSecondary
          },
          grid: {
            color: surfaceBorder
          }
        },
        y: {
          ticks: {
            color: textColorSecondary
          },
          grid: {
            color: surfaceBorder
          }
        }
      }
    };

    // Doluluk Oranı Grafiği
    this.occupancyChart = {
      labels: ['Dolu', 'Boş'],
      datasets: [
        {
          data: [this.stats.occupiedSlots, this.stats.availableSlots],
          backgroundColor: ['#ef4444', '#10b981'],
          hoverBackgroundColor: ['#dc2626', '#059669']
        }
      ]
    };

    // Günlük Gelir Grafiği (Son 7 gün - örnek veri)
    this.revenueChart = {
      labels: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'],
      datasets: [
        {
          label: 'Günlük Gelir (₺)',
          data: [1200, 1500, 1800, 1400, 2000, 1600, this.stats.todayRevenue],
          fill: false,
          borderColor: '#3b82f6',
          tension: 0.4,
          backgroundColor: 'rgba(59, 130, 246, 0.1)'
        }
      ]
    };
  }

  handleFree(slotId: number) {
    this.parkingService.setFree(slotId);
  }

  getDuration(entryTime?: Date): string {
    if (!entryTime) return '-';
    const now = new Date();
    const diff = now.getTime() - entryTime.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}s ${minutes}dk`;
  }

  calculateCurrentFee(entryTime?: Date): number {
    if (!entryTime) return 0;
    const now = new Date();
    const diff = now.getTime() - entryTime.getTime();
    const minutes = Math.ceil(diff / (1000 * 60));
    return this.parkingService.calculateFee(minutes);
  }
}
