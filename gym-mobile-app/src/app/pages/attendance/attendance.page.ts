import { Component, OnInit } from '@angular/core'; 
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent, IonHeader, IonTitle, IonToolbar, 
  IonButtons, IonBackButton, IonCard, IonCardContent,
  IonIcon, IonButton, IonBadge, IonList, IonItem, IonLabel 
} from '@ionic/angular/standalone';
import { BarcodeFormat } from '@zxing/library';
import { ZXingScannerModule } from '@zxing/ngx-scanner';
import { ApiService } from '../../services/api.service';
import { addIcons } from 'ionicons';
import { scanOutline, personOutline, checkmarkCircleOutline, alertCircleOutline, exitOutline } from 'ionicons/icons';

@Component({
  selector: 'app-attendance',
  templateUrl: './attendance.page.html',
  styleUrls: ['./attendance.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule, ZXingScannerModule,
    IonContent, IonHeader, IonTitle, IonToolbar, 
    IonButtons, IonBackButton, IonCard, IonCardContent,
    IonIcon, IonButton, IonBadge, IonList, IonItem, IonLabel
  ]
})
export class AttendancePage implements OnInit { 
  allowedFormats = [ BarcodeFormat.QR_CODE ];
  scanResult: any = null;
  todayAttendance: any[] = [];
  isScanning: boolean = true;

  constructor(private api: ApiService) {
    // Added exitOutline for the check-out button
    addIcons({ scanOutline, personOutline, checkmarkCircleOutline, alertCircleOutline, exitOutline });
  }

  ngOnInit() {
    this.loadTodayAttendance(); 
  }

  playVoice(text: string) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 1.0; 
    window.speechSynthesis.speak(utterance);
  }

  onCodeResult(resultString: string) {
    if (!this.isScanning) return; 
    
    this.isScanning = false; 
    this.processAttendance(resultString);
  }

  processAttendance(memberId: string) {
    this.api.checkInMember(memberId).subscribe({
      next: (res: any) => {
        this.scanResult = res; 
        
        if (res.member && res.member.status === 'Active') {
          this.scanResult.status = 'Active'; 
          this.playVoice(`Access Approved. Welcome ${res.member.firstName || 'back'}`);
          this.loadTodayAttendance(); 
        } else {
          this.scanResult.status = 'Inactive'; 
          this.playVoice('Access Denied. Account is inactive or expired.');
        }

        setTimeout(() => {
          this.scanResult = null;
          this.isScanning = true;
        }, 3000);
      },
      error: (err) => {
        console.error('Check-in error', err);
        this.playVoice('Error. Member not recognized.');
        
        setTimeout(() => {
          this.isScanning = true;
        }, 2000);
      }
    });
  }

  // 🛠️ NEW: Function to handle the check-out process as per design specs
  checkoutMember(memberId: string) {
    this.api.checkOutMember(memberId).subscribe({
      next: (res: any) => {
        this.playVoice('Check out successful. See you next time.');
        this.loadTodayAttendance(); // Refresh the list to hide the button or show time
      },
      error: (err) => {
        console.error('Check-out error', err);
        this.playVoice('Check out failed.');
      }
    });
  }

  loadTodayAttendance() {
    this.api.getTodayAttendance().subscribe({
      next: (data: any) => {
        this.todayAttendance = data;
      },
      error: (err) => console.error('Error loading attendance history', err)
    });
  }
}