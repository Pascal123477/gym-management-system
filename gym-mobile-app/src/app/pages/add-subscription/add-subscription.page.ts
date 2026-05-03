import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController, AlertController } from '@ionic/angular'; // ✅ Added AlertController
// ✅ Fixed path: Added extra ../ to reach the services folder
import { ApiService } from '../../services/api.service';
import { Router } from '@angular/router';
import { jsPDF } from 'jspdf'; // ✅ Added for PDF generation

@Component({
  selector: 'app-add-subscription',
  templateUrl: './add-subscription.page.html',
  styleUrls: ['./add-subscription.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class AddSubscriptionPage implements OnInit {
  members: any[] = [];
  
  // This object holds our form data
  subscriptionData = {
    memberId: '',
    planType: 'Monthly',
    amountPaid: 0
  };

  // ✅ Variable to store the receipt data for the onscreen button
  lastSubReceipt: any = null;

  constructor(
    private api: ApiService, 
    private router: Router,
    private toast: ToastController,
    private alertController: AlertController // ✅ Injected AlertController
  ) {}

  ngOnInit() {
    this.loadMembers();
  }

  loadMembers() {
    this.api.getMembers().subscribe({
      next: (data: any) => {
        this.members = data;
      },
      error: (err: any) => console.error('Could not load members', err)
    });
  }

  // ✅ New Function to generate and download the Subscription Receipt with Expiry
  downloadSubscriptionReceipt(receipt: any) {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [80, 160] // Slightly taller for extra info
    });

    doc.setFont("courier", "bold");
    doc.setFontSize(14);
    doc.text("GYM MASTER PRO", 40, 10, { align: "center" });
    
    doc.setFontSize(10);
    doc.setFont("courier", "normal");
    doc.text("--------------------------------", 40, 15, { align: "center" });
    
    doc.text(`Receipt No: ${receipt.receiptNo}`, 10, 25);
    doc.text(`Date: ${receipt.date}`, 10, 32);
    doc.text(`Member: ${receipt.clientName}`, 10, 45);
    doc.text(`Plan: ${receipt.plan}`, 10, 52);
    doc.text(`Amount Paid: Zm ${receipt.amount}`, 10, 60);

    // ✅ Highlight the Expiry Date
    doc.setFont("courier", "bold");
    doc.text(`EXPIRY DATE: ${receipt.expiryDate}`, 10, 75);
    
    doc.setFont("courier", "normal");
    doc.text("--------------------------------", 40, 85, { align: "center" });
    doc.text("SUBSCRIPTION ACTIVATED", 40, 95, { align: "center" });
    doc.text("THANK YOU!", 40, 100, { align: "center" });

    doc.save(`Sub_Receipt_${receipt.receiptNo}.pdf`);
  }

  async saveSubscription() {
    if (!this.subscriptionData.memberId || !this.subscriptionData.amountPaid) {
      const t = await this.toast.create({ message: 'Please fill all fields', duration: 2000, color: 'warning' });
      t.present();
      return;
    }

    this.api.addSubscription(this.subscriptionData).subscribe({
      next: async (res: any) => {
        // ✅ Capture the receipt data for the onscreen button
        this.lastSubReceipt = res.receipt;

        // ✅ Show a professional Alert instead of just a Toast so they can download immediately
        const alert = await this.alertController.create({
          header: 'SUBSCRIPTION SUCCESSFUL',
          subHeader: `Member: ${res.receipt?.clientName}`,
          message: `
            <div style="border: 1px dashed #45c590; padding: 10px; margin-top: 10px; text-align: left; font-family: monospace;">
              <p><strong>Plan:</strong> ${res.receipt?.plan}</p>
              <p><strong>Amount:</strong> Zm ${res.receipt?.amount}</p>
              <p style="color: #e74c3c;"><strong>Expires:</strong> ${res.receipt?.expiryDate}</p>
              <hr>
              <p style="text-align: center; color: #45c590; font-weight: bold;">STATUS: ACTIVE</p>
            </div>
          `,
          buttons: [
            {
              text: 'DOWNLOAD PDF',
              handler: () => {
                if (res.receipt) {
                  this.downloadSubscriptionReceipt(res.receipt);
                }
                return false; // Keep alert open
              }
            },
            {
              text: 'DONE',
              handler: () => {
                this.router.navigate(['/home']);
              }
            }
          ]
        });

        await alert.present();
      },
      error: (err: any) => console.error('Error saving subscription', err)
    });
  }
}