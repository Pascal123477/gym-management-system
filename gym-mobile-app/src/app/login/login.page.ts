import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController } from '@ionic/angular'; // ✅ Added AlertController
import { Router } from '@angular/router';
import { ApiService } from '../services/api.service'; 
import { addIcons } from 'ionicons'; // ✅ Added for icons
import { fitnessOutline } from 'ionicons/icons'; // ✅ Added for gym logo

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class LoginPage {
  loginData = {
    username: '',
    password: ''
  };

  constructor(
    private api: ApiService, 
    private router: Router,
    private alertCtrl: AlertController // ✅ Injected AlertController
  ) {
    // ✅ Register the gym icon
    addIcons({ fitnessOutline });
  }

  onLogin() {
    this.api.login(this.loginData).subscribe({
      next: (res: any) => {
        alert('Welcome!');
        this.router.navigate(['/home']);
      },
      error: (err: any) => {
        console.error(err);
        alert('Login Failed! Check if your Node.js server is running.');
      }
    });
  }

  goToRegister() {
    this.router.navigate(['/register']);
  }

  // ✅ UPDATED: Logic for the Forgot Password popup (Email or Phone)
  async forgotPassword() {
    const alert = await this.alertCtrl.create({
      header: 'Reset Password',
      subHeader: 'Enter your email or phone number to receive a reset link',
      inputs: [
        {
          name: 'identifier', // Changed from 'email' to 'identifier'
          type: 'text',       // Changed to 'text' to allow numbers
          placeholder: 'Email or Phone Number'
        }
      ],
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Send Reset Link',
          handler: (data) => {
            this.handleResetRequest(data.identifier);
          }
        }
      ]
    });

    await alert.present();
  }

  // ✅ UPDATED: Send the identifier (email/phone) to your Backend API
  handleResetRequest(identifier: string) {
    if (!identifier) {
      alert('Please enter a valid email or phone number.');
      return;
    }

    // This sends whatever the user typed to your backend reset service
    this.api.requestPasswordReset(identifier).subscribe({
      next: async (res: any) => {
        const confirmAlert = await this.alertCtrl.create({
          header: 'Link Sent!',
          message: 'If the details match an account, a reset link will be sent. Please check your email or messages (or the Node.js terminal for the link).',
          buttons: ['OK']
        });
        await confirmAlert.present();
      },
      error: (err: any) => {
        console.error('Reset error:', err);
        alert('Could not find a user with those details.');
      }
    });
  }
}