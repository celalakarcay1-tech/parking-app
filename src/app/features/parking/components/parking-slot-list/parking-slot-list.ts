import { Component, Input, Output, EventEmitter } from "@angular/core";
import { CommonModule } from "@angular/common";
import { TableModule } from "primeng/table";
import { TagModule } from "primeng/tag";
import { ButtonModule } from "primeng/button";
import { CardModule } from "primeng/card";
import { ParkingSlot } from "../../services/parking";

@Component({
  selector: "app-parking-slot-list",
  imports: [CommonModule, TableModule, TagModule, ButtonModule, CardModule],
  templateUrl: "./parking-slot-list.html",
  styleUrl: "./parking-slot-list.scss",
})
export class ParkingSlotList {
  @Input() slots: ParkingSlot[] = [];
  @Output() freeSlot = new EventEmitter<number>();

  onFree(slotId: number) {
    this.freeSlot.emit(slotId);
  }
}

