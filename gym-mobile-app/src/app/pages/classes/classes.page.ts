import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-classes',
  templateUrl: './classes.page.html',
  styleUrls: ['./classes.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class ClassesPage implements OnInit {
  classes: any[] = [];
  trainers: any[] = [];
  
  // Logic remains the same, used for the "INITIALIZE_NEW_CLASS" section
  newClass = {
    className: '',
    trainer: '',
    schedule: '',
    capacity: 20
  };

  constructor(private api: ApiService, private toast: ToastController) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    // Fetches the active deployments for the tech-list-cards
    this.api.getClasses().subscribe(res => this.classes = res);
    this.api.getTrainers().subscribe(res => this.trainers = res);
  }

  // Triggered by the "DEPLOY CLASS" neon button
  async saveClass() {
    if (!this.newClass.className || !this.newClass.trainer) {
      this.showToast('PROTOCOL_ERROR: Fill in all required fields');
      return;
    }

    this.api.createClass(this.newClass).subscribe({
      next: () => {
        this.showToast('SYSTEM_UPDATE: Class deployed successfully!');
        this.newClass = { className: '', trainer: '', schedule: '', capacity: 20 };
        this.loadData();
      },
      error: (err) => this.showToast('ACCESS_DENIED: ' + (err.error.message || 'Server Error'))
    });
  }

  async showToast(msg: string) {
    const toast = await this.toast.create({ 
      message: msg, 
      duration: 2000, 
      position: 'top',
      cssClass: 'tech-toast' // You can style this in global.scss to be neon!
    });
    toast.present();
  }
}