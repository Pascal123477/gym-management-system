import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonList, 
  IonItem, 
  IonLabel, 
  IonBadge, 
  IonButtons, 
  IonBackButton,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonCardHeader,
  IonCardContent,
  IonIcon,
  IonButton,
  IonFab,       
  IonFabButton,
  IonSearchbar,
  IonSelect, 
  IonSelectOption,
  AlertController // ✅ Added for security gate
} from '@ionic/angular/standalone';
import { ApiService } from '../../services/api.service'; 
import { addIcons } from 'ionicons'; 
import { 
  documentTextOutline, 
  downloadOutline, 
  searchOutline, 
  calendarOutline, 
  receiptOutline,
  lockClosedOutline, // ✅ Added for security UI
  keyOutline         // ✅ Added for security UI
} from 'ionicons/icons'; 

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.page.html',
  styleUrls: ['./reports.page.scss'],
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar, 
    IonList, 
    IonItem, 
    IonLabel, 
    IonBadge, 
    IonButtons, 
    IonBackButton,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardHeader,   
    IonCardContent,  
    IonIcon,
    IonButton,
    IonFab,         
    IonFabButton,
    IonSearchbar,
    IonSelect, 
    IonSelectOption 
  ]
})
export class ReportsPage implements OnInit {
  // ✅ Security State
  isAuthorized: boolean = false;

  subscriptions: any[] = [];
  filteredSubscriptions: any[] = [];
  totalRevenue: number = 0;

  selectedMonth: number = new Date().getMonth(); 
  selectedMonthName: string = '';
  monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  constructor(
    private api: ApiService,
    private alertCtrl: AlertController // ✅ Injected for PIN check
  ) {
    addIcons({ 
      documentTextOutline, 
      downloadOutline, 
      searchOutline, 
      calendarOutline, 
      receiptOutline,
      lockClosedOutline,
      keyOutline
    });
  }

  ngOnInit() {
    this.promptAdminAuth(); // ✅ Launch security gate immediately
  }

  // ✅ UPDATED: Admin Security Gate with explicit returns to fix TS7030
  async promptAdminAuth() {
    const alert = await this.alertCtrl.create({
      header: 'Admin Access Only',
      subHeader: 'Financial & Analytics Security',
      message: 'Please enter your Master PIN to view records.',
      backdropDismiss: false,
      inputs: [
        {
          name: 'pin',
          type: 'password',
          placeholder: 'Enter 4-6 Digit PIN',
          attributes: {
            inputmode: 'numeric'
          }
        }
      ],
      buttons: [
        {
          text: 'Exit',
          role: 'cancel',
          handler: () => {
            window.history.back();
            return true; // ✅ FIXED: Explicit return
          }
        },
        {
          text: 'Unlock',
          handler: (data) => {
            if (data.pin === '1234') { 
              this.isAuthorized = true;
              this.loadAllSubscriptions();
              return true; // ✅ FIXED: Explicit return to close alert
            } else {
              // We use a console log or a toast here because alert.message is often immutable post-present in some versions
              console.error('Invalid PIN');
              return false; // ✅ FIXED: Explicit return to keep alert open
            }
          }
        }
      ]
    });

    await alert.present();
  }

  ionViewWillEnter() {
    if (this.isAuthorized) {
      this.loadAllSubscriptions();
    }
  }

  loadAllSubscriptions() {
    this.api.getMembers().subscribe({
      next: (data: any) => {
        this.subscriptions = data;
        this.applyFilter(); 
      },
      error: (err: any) => {
        console.error('Error loading reports:', err);
      }
    });
  }

  isRegistrationExpired(member: any): boolean {
    if (!member.endDate) return false;
    const expiryDate = new Date(member.endDate);
    const today = new Date();
    const monthDiff = (today.getFullYear() - expiryDate.getFullYear()) * 12 + (today.getMonth() - expiryDate.getMonth());
    return monthDiff >= 4; 
  }

  applyFilter() {
    this.selectedMonthName = this.selectedMonth === -1 ? 'All Time' : this.monthNames[this.selectedMonth];

    if (this.selectedMonth === -1) {
      this.filteredSubscriptions = this.subscriptions;
    } else {
      this.filteredSubscriptions = this.subscriptions.filter(member => {
        const payDate = new Date(member.updatedAt || member.createdAt || new Date());
        return payDate.getMonth() === this.selectedMonth && payDate.getFullYear() === new Date().getFullYear();
      });
    }
    this.calculateTotalRevenue();
  }

  filterFinancials(event: any) {
    const searchTerm = event.target.value.toLowerCase();
    if (!searchTerm || searchTerm.trim() === '') {
      this.applyFilter(); 
      return;
    }

    this.filteredSubscriptions = this.filteredSubscriptions.filter(member => {
      const fullName = (member.firstName + ' ' + (member.lastName || '')).toLowerCase();
      return fullName.includes(searchTerm);
    });
  }

  calculateTotalRevenue() {
    this.totalRevenue = this.filteredSubscriptions.reduce((sum, member) => {
      const reg = this.isRegistrationExpired(member) ? 0 : (Number(member.registrationFee) || 0);
      const sub = Number(member.subPrice) || 0;
      return sum + reg + sub;
    }, 0);
  }

  downloadReceipt(member: any) {
    const doc = new jsPDF('p', 'mm', [80, 150]);
    doc.setFontSize(14);
    doc.setTextColor(56, 128, 255);
    doc.text('PAYMENT RECEIPT', 40, 15, { align: 'center' });
    doc.setFontSize(8);
    doc.setTextColor(100);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 10, 25);
    doc.setTextColor(0);
    doc.setFontSize(10);
    doc.text(`MEMBER: ${member.firstName.toUpperCase()}`, 10, 40);
    doc.text(`PLAN: ${member.planType || 'N/A'}`, 10, 47);
    const reg = this.isRegistrationExpired(member) ? 0 : (Number(member.registrationFee) || 0);
    const sub = Number(member.subPrice) || 0;
    doc.text(`Reg Fee: ZMW ${reg.toFixed(2)}`, 10, 60);
    doc.text(`Sub Price: ZMW ${sub.toFixed(2)}`, 10, 67);
    doc.line(10, 72, 70, 72);
    doc.text(`TOTAL: ZMW ${(reg + sub).toFixed(2)}`, 10, 80);
    
    doc.setFontSize(8);
    doc.setTextColor(150);
    const expiryDateText = member.endDate ? new Date(member.endDate).toLocaleDateString('en-GB') : '---';
    doc.text(`Subscription Expires: ${expiryDateText}`, 10, 95);
    
    doc.save(`Receipt_${member.firstName}.pdf`);
  }

  generatePDF() {
    if (this.filteredSubscriptions.length === 0) {
      alert("No data available to export for this selection.");
      return;
    }

    const doc = new jsPDF('l', 'mm', 'a4'); 
    doc.setFontSize(22);
    doc.setTextColor(56, 128, 255); 
    doc.text(`FINANCIAL REPORT: ${this.selectedMonthName.toUpperCase()}`, 14, 20);
    
    doc.setFontSize(10);
    doc.setTextColor(150);
    doc.text(`Exported on: ${new Date().toLocaleString()}`, 14, 28);

    doc.setTextColor(50);
    doc.setFontSize(12);
    doc.text(`Total Revenue: ZMW ${this.totalRevenue.toFixed(2)}`, 14, 35);

    const tableRows = this.filteredSubscriptions.map(member => [
      member.firstName ? member.firstName.toUpperCase() : 'N/A',
      member.planType || 'N/A',
      this.isRegistrationExpired(member) ? 'EXPIRED' : `ZMW ${Number(member.registrationFee || 0).toFixed(2)}`, 
      `ZMW ${Number(member.subPrice || 0).toFixed(2)}`,
      `ZMW ${( (this.isRegistrationExpired(member) ? 0 : Number(member.registrationFee || 0)) + Number(member.subPrice || 0)).toFixed(2)}`,
      member.status === 'Active' ? 'ACTIVE' : 'INACTIVE',
      member.endDate ? new Date(member.endDate).toLocaleDateString('en-GB') : '---'
    ]);

    autoTable(doc, {
      startY: 40,
      head: [['MEMBER NAME', 'PLAN', 'REG. FEE', 'SUB. AMOUNT', 'TOTAL PAID', 'STATUS', 'EXPIRY DATE']],
      body: tableRows,
      theme: 'striped',
      headStyles: { fillColor: [56, 128, 255], textColor: [255, 255, 255], fontStyle: 'bold', halign: 'center' },
      styles: { fontSize: 8, halign: 'center' }, 
      columnStyles: {
        0: { fontStyle: 'bold', halign: 'left' }, 
        4: { fontStyle: 'bold' }
      }
    });

    doc.save(`Gym_Report_${this.selectedMonthName}_${new Date().getFullYear()}.pdf`);
  }
}