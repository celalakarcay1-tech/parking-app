import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ChartModule } from 'primeng/chart';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { Parking, Transaction } from '../../services/parking';
import { Observable, map } from 'rxjs';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, CardModule, ChartModule, TableModule, TagModule],
  templateUrl: './reports.html',
  styleUrl: './reports.scss'
})
export class Reports implements OnInit {
  transactions$!: Observable<Transaction[]>;
  stats: any = {
    totalSlots: 0,
    occupiedSlots: 0,
    availableSlots: 0,
    occupancyRate: 0,
    todayTransactions: 0,
    todayRevenue: 0,
    totalRevenue: 0
  };

  occupancyChart: any;
  revenueChart: any;
  dailyTransactionsChart: any;
  chartOptions: any;

  constructor(private parkingService: Parking) {}

  ngOnInit() {
    this.transactions$ = this.parkingService.transactions$;

    this.parkingService.slots$.subscribe(() => {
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

    // Gelir Grafiği (Son 7 gün - örnek veri)
    this.revenueChart = {
      labels: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'],
      datasets: [
        {
          label: 'Günlük Gelir (₺)',
          data: [1200, 1500, 1800, 1400, 2000, 1600, this.stats.todayRevenue],
          fill: true,
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4
        }
      ]
    };

    // Günlük İşlem Grafiği
    this.dailyTransactionsChart = {
      labels: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'],
      datasets: [
        {
          label: 'Giriş',
          data: [45, 52, 48, 55, 60, 35, 25],
          fill: false,
          borderColor: '#10b981',
          tension: 0.4
        },
        {
          label: 'Çıkış',
          data: [42, 50, 46, 53, 58, 33, 23],
          fill: false,
          borderColor: '#ef4444',
          tension: 0.4
        }
      ]
    };
  }

  getDuration(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}s ${mins}dk`;
    }
    return `${mins}dk`;
  }
}
