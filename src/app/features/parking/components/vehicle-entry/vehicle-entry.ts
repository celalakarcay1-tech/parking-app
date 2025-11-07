import { Component, EventEmitter, Output } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { SelectModule } from "primeng/select";
import { InputTextModule } from "primeng/inputtext";
import { ButtonModule } from "primeng/button";
import { CardModule } from "primeng/card";
import { Parking, ParkingSlot } from "../../services/parking";

@Component({
  selector: "app-vehicle-entry",
  imports: [CommonModule, FormsModule, SelectModule, InputTextModule, ButtonModule, CardModule],
  templateUrl: "./vehicle-entry.html",
  styleUrl: "./vehicle-entry.scss",
})
export class VehicleEntry {
  @Output() submitEntry = new EventEmitter<{ slotId: number; plate: string }>();

  selectedSlot?: number;
  plate = "";
  availableSlots: { label: string; value: number }[] = [];

  constructor(private parkingService: Parking) {
    this.parkingService.slots$.subscribe((slots) => {
      this.availableSlots = slots
        .filter((slot) => !slot.isOccupied)
        .map((slot) => ({ label: slot.number, value: slot.id }));
    });
  }

  onSubmit() {
    if (this.selectedSlot && this.plate.trim()) {
      this.submitEntry.emit({ slotId: this.selectedSlot, plate: this.plate.trim() });
      this.selectedSlot = undefined;
      this.plate = "";
    }
  }
}

