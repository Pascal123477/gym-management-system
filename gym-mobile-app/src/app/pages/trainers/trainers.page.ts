import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController, ToastController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import { addIcons } from 'ionicons';
import { personAddOutline, trashOutline, callOutline, medalOutline, personOutline, addCircleOutline } from 'ionicons/icons';

@Component({
  selector: 'app-trainers',
  templateUrl: './trainers.page.html',
  styleUrls: ['./trainers.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class TrainersPage implements OnInit {
  trainers: any[] = [];
  
  newTrainer = {
    name: '',
    specialization: '',
    phone: '',
    email: ''
  };

  constructor(
    private api: ApiService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {
    addIcons({ personAddOutline, trashOutline, callOutline, medalOutline, personOutline, addCircleOutline });
  }

  ngOnInit() {
    this.loadTrainers();
  }

  loadTrainers() {
    this.api.getTrainers().subscribe({
      next: (res) => this.trainers = res,
      error: (err) => console.error('ACCESS_DENIED: Error fetching personnel:', err)
    });
  }

  async saveTrainer() {
    if (!this.newTrainer.name || !this.newTrainer.phone) {
      this.showToast('PROTOCOL_ERROR: Name and Phone required', 'warning');
      return;
    }

    this.api.addTrainer(this.newTrainer).subscribe({
      next: () => {
        this.showToast('SYSTEM_UPDATE: Unit deployed successfully!', 'success');
        this.loadTrainers();
        this.resetForm();
      },
      error: (err) => this.showToast('CRITICAL_FAILURE: ' + err.error.message, 'danger')
    });
  }

  resetForm() {
    this.newTrainer = { name: '', specialization: '', phone: '', email: '' };
  }

  async showToast(msg: string, color: string) {
    const toast = await this.toastCtrl.create({
      message: msg,
      duration: 2500,
      color: color,
      position: 'top',
      cssClass: 'tech-toast'
    });
    toast.present();
  }
}