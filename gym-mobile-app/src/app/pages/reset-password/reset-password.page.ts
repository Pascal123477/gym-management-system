import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { addIcons } from 'ionicons';
import { lockOpenOutline } from 'ionicons/icons';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.page.html',
  styleUrls: ['./reset-password.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class ResetPasswordPage implements OnInit {
  token: string = '';
  isSubmitting: boolean = false; 
  passwords = {
    new: '',
    confirm: ''
  };

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    private router: Router
  ) {
    addIcons({ lockOpenOutline });
  }

  ngOnInit() {
    // ✅ FIX: Checking both Path Params AND Query Params
    // This ensures 'reset-password/123' and 'reset-password?token=123' both work.
    const pathToken = this.route.snapshot.paramMap.get('token');
    const queryToken = this.route.snapshot.queryParamMap.get('token');

    this.token = (pathToken || queryToken || '').trim();
    
    // 🚨 DIAGNOSTIC ALERT: 
    if (this.token) {
      console.log("✅ Token captured successfully: ", this.token);
      // alert("Token captured successfully: " + this.token); // Optional: keep for physical device testing
    } else {
      console.error("❌ ERROR: No token found in the URL.");
      alert("ERROR: No token found. Please use the full link from the terminal.");
    }
  }

  resetPassword() {
    // 1. Check if passwords match
    if (this.passwords.new !== this.passwords.confirm) {
      alert("Passwords do not match!");
      return;
    }

    // 2. Ensure we have a token before sending
    if (!this.token) {
      alert("Invalid request. No security token found in the link.");
      return;
    }

    if (this.isSubmitting) return; 
    this.isSubmitting = true;

    const data = {
      token: this.token, 
      newPassword: this.passwords.new
    };

    this.api.completePasswordReset(data).subscribe({
      next: (res) => {
        alert("Password updated successfully! Please login.");
        this.router.navigate(['/login']);
        this.isSubmitting = false;
      },
      error: (err) => {
        this.isSubmitting = false;
        alert("Link expired or invalid token. Please request a new one.");
        console.error("Reset Error Details:", err);
      }
    });
  }
}