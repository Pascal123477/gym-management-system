import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ApiService } from '../services/api.service';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-revenue',
  templateUrl: './revenue.page.html',
  styleUrls: ['./revenue.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class RevenuePage implements OnInit {
  // Targets the <canvas #revenueChart> in your HTML
  @ViewChild('revenueChart') private revenueChart!: ElementRef;
  
  revenueData: any = null;
  chart: any;

  constructor(private api: ApiService) { }

  ngOnInit() {
    this.loadRevenue();
  }

  loadRevenue() {
    this.api.getRevenueReport().subscribe({
      next: (data) => {
        this.revenueData = data;
        // Small delay to ensure the canvas is rendered before drawing
        setTimeout(() => {
          this.createChart();
        }, 300);
      },
      error: (err) => console.error('Error loading revenue:', err)
    });
  }

  createChart() {
    if (this.chart) {
      this.chart.destroy();
    }

    const ctx = this.revenueChart.nativeElement;
    this.chart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['REGISTRATIONS', 'PAYMENTS'],
        datasets: [{
          label: 'Revenue Breakdown',
          data: [this.revenueData.registrationRevenue, this.revenueData.paymentRevenue],
          // Updated to Neon Cyan and Matrix Green to match your tech theme
          backgroundColor: ['#00ffff', '#2ecc71'], 
          hoverOffset: 15,
          borderWidth: 2,
          borderColor: 'rgba(255, 255, 255, 0.1)'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 20,
              // White text with custom font styling for visibility on dark background
              color: '#ffffff',
              font: { 
                size: 12, 
                weight: 'bold',
                family: "'Courier New', Courier, monospace" 
              }
            }
          }
        },
        // Added cutout for a sharper "Ring" look
        cutout: '70%'
      }
    });
  }
}