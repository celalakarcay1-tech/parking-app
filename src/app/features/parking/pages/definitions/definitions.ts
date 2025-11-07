import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { DrawerModule } from 'primeng/drawer';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { Parking, ParkingSlot } from '../../services/parking';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-definitions',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    ButtonModule,
    InputTextModule,
    TableModule,
    DrawerModule,
    SelectModule,
    TagModule,
    TooltipModule
  ],
  templateUrl: './definitions.html',
  styleUrl: './definitions.scss'
})
export class Definitions implements OnInit {
  slots$!: Observable<ParkingSlot[]>;
  sidebarVisible = false;
  selectedSlot: ParkingSlot | null = null;
  newSlot: Partial<ParkingSlot> = {
    number: '',
    type: 'Standart',
    isActive: true
  };

  slotTypes = [
    { label: 'Standart', value: 'Standart' },
    { label: 'Engelli', value: 'Engelli' },
    { label: 'VIP', value: 'VIP' },
    { label: 'Elektrikli Araç', value: 'Elektrikli Araç' }
  ];

  constructor(private parkingService: Parking) {}

  ngOnInit() {
    this.slots$ = this.parkingService.slots$;
  }

  openNew() {
    this.newSlot = {
      number: '',
      type: 'Standart',
      isActive: true
    };
    this.selectedSlot = null;
    this.sidebarVisible = true;
  }

  editSlot(slot: ParkingSlot) {
    this.selectedSlot = { ...slot };
    this.newSlot = { ...slot };
    this.sidebarVisible = true;
  }

  saveSlot() {
    if (!this.newSlot.number) {
      return;
    }

    if (this.selectedSlot) {
      // Güncelleme
      this.parkingService.updateSlot(this.selectedSlot.id, {
        number: this.newSlot.number!,
        type: this.newSlot.type!,
        isActive: this.newSlot.isActive!
      });
    } else {
      // Yeni ekleme
      this.parkingService.addSlot({
        number: this.newSlot.number!,
        type: this.newSlot.type!,
        isActive: this.newSlot.isActive!
      });
    }
    this.sidebarVisible = false;
    this.selectedSlot = null;
  }

  closeSidebar() {
    this.sidebarVisible = false;
    this.selectedSlot = null;
  }

  deleteSlot(slot: ParkingSlot) {
    if (slot.isOccupied) {
      alert('Dolu park yeri silinemez!');
      return;
    }
    if (confirm(`"${slot.number}" park yeri silinsin mi?`)) {
      this.parkingService.deleteSlot(slot.id);
    }
  }

  toggleActive(slot: ParkingSlot) {
    if (slot.isOccupied) {
      alert('Dolu park yeri pasif yapılamaz!');
      return;
    }
    this.parkingService.updateSlot(slot.id, { isActive: !slot.isActive });
  }

  getTypeSeverity(type: string): 'success' | 'secondary' | 'info' | 'warn' | 'danger' | 'contrast' | null | undefined {
    switch (type) {
      case 'VIP':
        return 'warn';
      case 'Engelli':
        return 'info';
      case 'Elektrikli Araç':
        return 'success';
      default:
        return 'secondary';
    }
  }
}
