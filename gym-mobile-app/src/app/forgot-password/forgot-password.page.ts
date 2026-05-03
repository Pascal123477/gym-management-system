import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonItem, IonLabel, IonInput, IonButton, IonIcon } from '@ionic/angular/standalone';
import { Router } from '@angular/router'; // ✅ Added for navigation

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.page.html',
  styleUrls: ['./forgot-password.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, 
    IonItem, IonLabel, IonInput, IonButton, IonIcon, // ✅ Added missing Ionic components
    CommonModule, FormsModule
  ]
})
export class ForgotPasswordPage implements OnInit {

  // ✅ FIXED: Added the variable for your [(ngModel)]
  resetIdentifier: string = "";

  constructor(private router: Router) { } // ✅ Injected router

  ngOnInit() {
  }

  // ✅ FIXED: Logic to handle both Email or Phone Number
  onResetPassword() {
    if (!this.resetIdentifier) {
      console.log("Please enter an email or phone number");
      return;
    }
    console.log('Sending reset link to:', this.resetIdentifier);
  }

  // ✅ FIXED: Navigation back to login
  goToLogin() {
    this.router.navigate(['/login']);
  }

}