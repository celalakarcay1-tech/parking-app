import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { MessageModule } from 'primeng/message';
import { Parking, ParkingSlot, Vehicle } from '../../services/parking';
import { Observable, map, take } from 'rxjs';

@Component({
  selector: 'app-vehicle-entry',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    ButtonModule,
    InputTextModule,
    SelectModule,
    TableModule,
    TagModule,
    DialogModule,
    MessageModule
  ],
  templateUrl: './vehicle-entry.html',
  styleUrl: './vehicle-entry.scss'
})
export class VehicleEntry implements OnInit {
  availableSlots$!: Observable<ParkingSlot[]>;
  parkedVehicles$!: Observable<Vehicle[]>;
  
  newVehicle: Partial<Vehicle> = {
    plate: '',
    brand: '',
    model: '',
    color: '',
    slotId: undefined
  };

  exitDialogVisible = false;
  selectedVehicleForExit: Vehicle | null = null;
  exitFee = 0;
  exitDuration = 0;

  slotOptions: { label: string; value: number }[] = [];

  constructor(private parkingService: Parking) {}

  ngOnInit() {
    this.availableSlots$ = this.parkingService.slots$.pipe(
      map(slots => slots.filter(s => !s.isOccupied && s.isActive))
    );

    this.parkedVehicles$ = this.parkingService.vehicles$.pipe(
      map(vehicles => vehicles.filter(v => v.status === 'parked'))
    );

    this.availableSlots$.subscribe(slots => {
      this.slotOptions = slots.map(s => ({
        label: `${s.number} (${s.type})`,
        value: s.id
      }));
    });
  }

  onSlotChange() {
    // Slot seçildiğinde yapılacak işlemler
  }

  addVehicle() {
    if (!this.newVehicle.plate || !this.newVehicle.slotId) {
      return;
    }

    let slot: ParkingSlot | undefined;
    this.parkingService.slots$.pipe(
      take(1),
      map(slots => slots.find(s => s.id === this.newVehicle.slotId))
    ).subscribe(s => slot = s);
    
    if (!slot || slot.isOccupied) {
      return;
    }

    this.parkingService.addVehicle({
      plate: this.newVehicle.plate!,
      brand: this.newVehicle.brand,
      model: this.newVehicle.model,
      color: this.newVehicle.color,
      slotId: this.newVehicle.slotId,
      entryTime: new Date()
    });

    this.parkingService.setOccupied(this.newVehicle.slotId!, this.newVehicle.plate!);

    // Formu temizle
    this.newVehicle = {
      plate: '',
      brand: '',
      model: '',
      color: '',
      slotId: undefined
    };
  }

  openExitDialog(vehicle: Vehicle) {
    this.selectedVehicleForExit = vehicle;
    let slot: ParkingSlot | undefined;
    this.parkingService.slots$.pipe(
      take(1),
      map(slots => slots.find(s => s.id === vehicle.slotId))
    ).subscribe(s => slot = s);
    
    if (slot && slot.entryTime) {
      const now = new Date();
      const diff = now.getTime() - slot.entryTime.getTime();
      this.exitDuration = Math.ceil(diff / (1000 * 60)); // dakika
      this.exitFee = this.parkingService.calculateFee(this.exitDuration);
    }
    
    this.exitDialogVisible = true;
  }

  exitVehicle() {
    if (!this.selectedVehicleForExit || !this.selectedVehicleForExit.slotId) {
      return;
    }

    this.parkingService.setFree(this.selectedVehicleForExit.slotId);
    this.exitDialogVisible = false;
    this.selectedVehicleForExit = null;
  }

  getDuration(entryTime?: Date): string {
    if (!entryTime) return '-';
    const now = new Date();
    const diff = now.getTime() - entryTime.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}s ${minutes}dk`;
  }

  formatDuration(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}s ${mins}dk`;
    }
    return `${mins}dk`;
  }
}

