import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController } from '@ionic/angular'; 
import { Router } from '@angular/router';
import { ApiService } from '../services/api.service';
import { jsPDF } from 'jspdf'; 
import { QRCodeComponent } from 'angularx-qrcode'; // ✅ Updated to QRCodeComponent

@Component({
  selector: 'app-add-member',
  templateUrl: './add-member.page.html',
  styleUrls: ['./add-member.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, QRCodeComponent] // ✅ Added QRCodeComponent to imports
})
export class AddMemberPage {
  // This object matches your Mongoose Schema exactly
  memberData = {
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    price: 0, 
    planType: 'Monthly', // ✅ Added default plan type for the QR system
    status: 'Active' 
  };

  lastReceipt: any = null;

  constructor(
    private api: ApiService, 
    private router: Router,
    private alertController: AlertController 
  ) {}

  downloadReceipt(receipt: any) {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [80, 150] 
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
    doc.text(`Phone: ${receipt.phone}`, 10, 52);
    doc.text(`Plan: ${receipt.plan}`, 10, 59);
    doc.text(`Amount Paid: ZMW ${receipt.amount}`, 10, 70); 
    
    // ✅ Added a small note about the QR Pass
    doc.setFontSize(8);
    doc.text("Show your digital QR Pass at the front desk", 40, 76, { align: "center" });

    doc.setFontSize(10);
    doc.text("--------------------------------", 40, 80, { align: "center" });
    doc.text("THANK YOU FOR JOINING!", 40, 90, { align: "center" });

    doc.save(`Receipt_${receipt.receiptNo}.pdf`);
  }

  saveMember() {
    // Basic validation
    if (!this.memberData.firstName || !this.memberData.lastName || !this.memberData.phone) {
      alert('Please fill in all required fields (Name and Phone)');
      return;
    }

    const moneyValue = Number(this.memberData.price || 0);

    const dataToSave = {
      ...this.memberData,
      price: moneyValue,
      amountPaid: moneyValue,
      registrationFee: moneyValue,
      subPrice: moneyValue 
    };

    console.log('Sending to Backend:', dataToSave);

    this.api.registerMember(dataToSave).subscribe({
      next: async (res: any) => {
        this.lastReceipt = res.receipt;
        
        // ✅ The unique Member ID is now available in res.member._id
        const memberId = res.member?._id;

        const alert = await this.alertController.create({
          header: 'REGISTRATION SUCCESSFUL',
          subHeader: `Receipt No: ${res.receipt?.receiptNo || 'N/A'}`,
          cssClass: 'custom-receipt-alert',
          message: `
            <div style="border: 1px dashed #ccc; padding: 10px; margin-top: 10px; text-align: left; font-family: monospace;">
              <p><strong>Date:</strong> ${res.receipt?.date}</p>
              <p><strong>Member:</strong> ${res.receipt?.clientName}</p>
              <p><strong>Amount:</strong> ZMW ${res.receipt?.amount}</p> 
              <p><strong>Plan:</strong> ${res.receipt?.plan}</p>
              <hr>
              <p style="text-align: center; color: green; font-weight: bold;">STATUS: ${res.receipt?.status}</p>
              <p style="font-size: 0.8rem; text-align: center;">Unique ID generated for QR Pass</p>
            </div>
          `, 
          buttons: [
            {
              text: 'DOWNLOAD PDF',
              handler: () => {
                if (res.receipt) {
                  this.downloadReceipt(res.receipt);
                }
                return false; 
              }
            },
            {
              text: 'DONE',
              handler: () => {
                this.router.navigate(['/members']);
              }
            }
          ]
        });

        await alert.present();
      },
      error: (err) => {
        console.error(err);
        alert('Error: ' + (err.error?.message || 'Could not save member'));
      }
    });
  }
}