import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
// ✅ Updated from '../services/api' to '../services/api.service'
import { ApiService } from '../services/api.service'; 

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class RegisterPage {
  // Data for the new user
  userData = {
    name: '',
    email: '',    // ✅ Added email field to capture user input
    phone: '',    // ✅ NEW: Added phone field for ngModel binding
    username: '',
    password: ''
  };

  constructor(private api: ApiService, private router: Router) {}

  onRegister() {
    // We need to add a register function to our api.ts next!
    this.api.register(this.userData).subscribe({
      next: (res: any) => {
        alert('Registration Successful! Now you can login.');
        this.router.navigate(['/login']);
      },
      error: (err: any) => {
        console.error(err);
        
        // ✅ NEW: Specific logic to detect if email or phone is already in the system
        if (err.status === 400 || err.status === 409) {
          alert('Registration Failed: Email or Phone Number is already in use.');
        } else {
          alert('Registration Failed. Check if your backend is running.');
        }
      }
    });
  }

  // ✅ Added this function to fix the "Property router is private" error
  goToLogin() {
    this.router.navigate(['/login']);
  }
}