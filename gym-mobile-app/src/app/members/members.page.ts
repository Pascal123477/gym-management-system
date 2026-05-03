import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ModalController, AlertController } from '@ionic/angular'; 
import { ApiService } from '../services/api.service'; 
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { 
  addOutline, 
  personOutline, 
  callOutline, 
  trashOutline, 
  pauseOutline, 
  playOutline,
  timeOutline,           
  documentTextOutline,    
  downloadOutline,
  searchOutline,
  qrCodeOutline, 
  createOutline 
} from 'ionicons/icons';
import { jsPDF } from 'jspdf'; 
import { QRCodeComponent } from 'angularx-qrcode'; // ✅ Changed to QRCodeComponent

@Component({
  selector: 'app-members',
  templateUrl: './members.page.html',
  styleUrls: ['./members.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, QRCodeComponent] // ✅ Changed to QRCodeComponent
})
export class MembersPage implements OnInit {
  members: any[] = []; 
  filteredMembers: any[] = []; 

  constructor(
    private api: ApiService, 
    private router: Router,
    private alertCtrl: AlertController,
    private modalCtrl: ModalController 
  ) {
    addIcons({ 
      addOutline, 
      personOutline, 
      callOutline, 
      trashOutline, 
      pauseOutline, 
      playOutline,
      timeOutline,
      documentTextOutline,
      downloadOutline,
      searchOutline,
      qrCodeOutline, 
      createOutline 
    });
  }

  ngOnInit() {
    this.loadMembers();
  }

  ionViewWillEnter() {
    this.loadMembers();
  }

  loadMembers() {
    this.api.getMembers().subscribe({
      next: (data: any) => { 
        this.members = data;
        this.filteredMembers = data; 
        console.log('Members loaded:', this.members); 
      },
      error: (err) => {
        console.error('Error fetching members:', err);
      }
    });
  }

  filterMembers(event: any) {
    const searchTerm = event.target.value.toLowerCase();

    if (!searchTerm || searchTerm.trim() === '') {
      this.filteredMembers = this.members;
      return;
    }

    this.filteredMembers = this.members.filter(member => {
      const name = (member.firstName + ' ' + member.lastName).toLowerCase();
      const phone = member.phone.toLowerCase();
      return name.includes(searchTerm) || phone.includes(searchTerm);
    });
  }

  async openQRPass(member: any) {
    const modal = await this.modalCtrl.create({
      component: QRPassComponent,
      componentProps: { member: member },
      cssClass: 'qr-pass-modal'
    });
    return await modal.present();
  }

  async openEditModal(member: any) {
    const alert = await this.alertCtrl.create({
      header: 'Edit Member',
      inputs: [
        { name: 'firstName', value: member.firstName, placeholder: 'First Name', type: 'text' },
        { name: 'lastName', value: member.lastName, placeholder: 'Last Name', type: 'text' },
        { name: 'phone', value: member.phone, placeholder: 'Phone', type: 'tel' },
        { name: 'email', value: member.email, placeholder: 'Email', type: 'email' }
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Save',
          handler: (data) => {
            this.api.updateMember(member._id, data).subscribe({
              next: () => this.loadMembers(),
              error: (err) => console.error('Error updating member:', err)
            });
          }
        }
      ]
    });
    await alert.present();
  }

  generateReceiptFromList(member: any) {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [80, 150] 
    });

    const totalPaid = member.registrationFee || member.amountPaid || member.subPrice || member.price || 0;
    const receiptNo = "GMP-" + (member._id ? member._id.substring(member._id.length - 6).toUpperCase() : '000000');

    doc.setFont("courier", "bold");
    doc.setFontSize(14);
    doc.text("GYM MASTER PRO", 40, 10, { align: "center" });
    
    doc.setFontSize(10);
    doc.setFont("courier", "normal");
    doc.text("--------------------------------", 40, 15, { align: "center" });
    
    doc.text(`Receipt No: ${receiptNo}`, 10, 25);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 10, 32);
    doc.text(`Member: ${member.firstName} ${member.lastName}`, 10, 45);
    doc.text(`Phone: ${member.phone}`, 10, 52);
    doc.text(`Plan: ${member.planType || 'Standard'}`, 10, 59);
    
    doc.text(`Amount Paid: ZMW ${Number(totalPaid).toFixed(2)}`, 10, 70);
    
    doc.text("--------------------------------", 40, 80, { align: "center" });
    doc.text("DUPLICATE RECEIPT", 40, 85, { align: "center" });
    doc.text("THANK YOU FOR JOINING!", 40, 95, { align: "center" });

    doc.save(`Receipt_${member.lastName}_${receiptNo}.pdf`);
  }

  async viewDetails(member: any) {
    const totalPaid = member.registrationFee || member.amountPaid || member.subPrice || member.price || 0;

    const alert = await this.alertCtrl.create({
      header: `${member.firstName} ${member.lastName}`,
      subHeader: `Status: ${member.status}`,
      message: `
        <div style="text-align: left;">
          <p><strong>Phone:</strong> ${member.phone}</p>
          <p><strong>Plan:</strong> ${member.planType || 'No Active Plan'}</p>
          <p><strong>Total Paid:</strong> ZMW ${Number(totalPaid).toFixed(2)}</p>
          <p><strong>Expires:</strong> ${member.endDate ? new Date(member.endDate).toLocaleDateString() : 'N/A'}</p>
        </div>
      `,
      buttons: ['Close']
    });

    await alert.present();
  }

  toggleStatus(member: any) {
    const memberId = member._id || member.id; 
    if (!memberId) return;

    const newStatus = member.status === 'Active' ? 'Inactive' : 'Active';
    this.api.updateMemberStatus(memberId, newStatus).subscribe({
      next: () => this.loadMembers(),
      error: (err) => console.error('Error updating status:', err)
    });
  }

  removeMember(id: string) {
    if (!id) return;
    if (confirm('Are you sure you want to delete this member?')) {
      this.api.deleteMember(id).subscribe({
        next: () => this.loadMembers(),
        error: (err) => console.error('Error deleting member:', err)
      });
    }
  }

  goToAddMember() {
    this.router.navigate(['/add-member']); 
  }
}

@Component({
  selector: 'app-qr-pass',
  standalone: true,
  imports: [IonicModule, CommonModule, QRCodeComponent], // ✅ Changed to QRCodeComponent
  template: `
    <ion-header class="ion-no-border">
      <ion-toolbar color="dark">
        <ion-title>DIGITAL PASS</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="close()" color="light">Close</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding ion-text-center" style="--background: #1a1a1a; color: white;">
      <div style="margin-top: 20px; border: 2px solid #3880ff; border-radius: 20px; padding: 20px; background: #222;">
        <h2 style="font-weight: 800; margin-bottom: 5px; text-transform: uppercase;">{{ member.firstName }} {{ member.lastName }}</h2>
        <p style="opacity: 0.7; margin-bottom: 20px; font-size: 0.8rem;">ID: {{ member._id }}</p>

        <div style="background: white; padding: 15px; border-radius: 15px; display: inline-block;">
          <qrcode [qrdata]="member._id" [width]="220" [errorCorrectionLevel]="'M'"></qrcode>
        </div>

        <div style="margin-top: 25px;">
          <ion-badge [color]="member.status === 'Active' ? 'success' : 'danger'" style="padding: 10px 20px; font-size: 1rem; border-radius: 8px;">
            {{ member.status | uppercase }}
          </ion-badge>
        </div>

        <p style="margin-top: 15px; font-size: 0.9rem; color: #ddd;">
          Valid until: <span style="color: #55efc4; font-weight: bold;">{{ member.endDate | date:'mediumDate' }}</span>
        </p>
      </div>

      <p style="margin-top: 40px; font-size: 0.8rem; opacity: 0.6; line-height: 1.4;">
        Scan this QR code at the gym entrance.<br>Your access status is checked in real-time.
      </p>
    </ion-content>
  `
})
export class QRPassComponent {
  member: any;
  constructor(private modalCtrl: ModalController) {}
  close() { this.modalCtrl.dismiss(); }
}