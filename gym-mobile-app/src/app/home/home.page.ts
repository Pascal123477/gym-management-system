import { Component } from '@angular/core';
import { 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonContent, 
  IonGrid, 
  IonRow, 
  IonCol, 
  IonCard, 
  IonCardHeader, 
  IonCardSubtitle, 
  IonCardTitle, 
  IonCardContent, 
  IonList, 
  IonListHeader, 
  IonLabel, 
  IonItem, 
  IonIcon, 
  IonButtons, 
  IonButton 
} from '@ionic/angular/standalone'; 
import { Router } from '@angular/router'; 
import { addIcons } from 'ionicons'; 
import { 
  logOut, 
  logOutOutline, 
  peopleOutline, 
  calendarOutline, 
  chevronForwardOutline,
  cardOutline,
  barChartOutline,
  cashOutline,
  medalOutline, // ✅ Added for Trainers
  fitnessOutline // ✅ Added for Classes
} from 'ionicons/icons';
import { ApiService } from '../services/api.service'; 
import { Chart, registerables } from 'chart.js'; 

Chart.register(...registerables); 

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true, 
  imports: [
    IonHeader, 
    IonToolbar, 
    IonTitle, 
    IonContent, 
    IonGrid, 
    IonRow, 
    IonCol, 
    IonCard, 
    IonCardHeader, 
    IonCardSubtitle, 
    IonCardTitle, 
    IonCardContent, 
    IonList, 
    IonListHeader, 
    IonLabel, 
    IonItem, 
    IonIcon, 
    IonButtons, 
    IonButton
  ], 
})
export class HomePage {
  totalMembers: number = 0;
  activeMembers: number = 0;
  checkinsToday: number = 0; 
  attendanceChart: any; 

  // ✅ ADDED: Exposing global functions for debugging
  alert = (msg: string) => window.alert(msg);

  constructor(
    public router: Router, 
    private api: ApiService 
  ) {
    addIcons({ 
      'log-out': logOut,
      'log-out-outline': logOutOutline, 
      'people-outline': peopleOutline, 
      'calendar-outline': calendarOutline, 
      'chevron-forward-outline': chevronForwardOutline,
      'card-outline': cardOutline,
      'bar-chart-outline': barChartOutline,
      'cash-outline': cashOutline,
      'medal-outline': medalOutline, // ✅ Registered Trainer Icon
      'fitness-outline': fitnessOutline // ✅ Registered Classes Icon
    });
  }
  
  ionViewWillEnter() {
    this.loadDashboardData();
    this.loadAttendanceStats(); 
  }

  loadDashboardData() {
    this.api.getMemberCounts().subscribe({
      next: (data: any) => {
        this.totalMembers = data.total;
        this.activeMembers = data.active;
      },
      error: (err) => console.error('Error fetching dashboard stats:', err)
    });

    this.api.getDashboardSummary().subscribe({
      next: (data: any) => {
        this.checkinsToday = data.checkinsToday;
      },
      error: (err) => console.error('Error fetching summary:', err)
    });
  }

  loadAttendanceStats() {
    this.api.getHourlyStats().subscribe({
      next: (data: any[]) => {
        const labels = data.map(item => `${item._id}:00`);
        const counts = data.map(item => item.count);
        this.updateChart(labels, counts);
      },
      error: (err) => console.error('Error fetching chart data:', err)
    });
  }

  updateChart(labels: string[], counts: number[]) {
    const ctx = document.getElementById('attendanceChart') as HTMLCanvasElement;
    
    if (this.attendanceChart) {
      this.attendanceChart.destroy();
    }

    this.attendanceChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Check-ins',
          data: counts,
          backgroundColor: 'rgba(56, 128, 255, 0.8)', 
          borderColor: '#3880ff',
          borderWidth: 1,
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: { 
            beginAtZero: true, 
            grid: { color: 'rgba(255,255,255,0.1)' }, 
            ticks: { color: '#fff', stepSize: 1 } 
          },
          x: { 
            grid: { display: false }, 
            ticks: { color: '#fff' } 
          }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }

  // ✅ UPDATED: Added debugging logs to verify the function is called
  logout() {
    console.log('Logout button pressed!');
    // this.alert('Logout triggered'); // Uncomment this line to see a popup on your screen
    this.api.logout();
  }
}