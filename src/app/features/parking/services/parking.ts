import { Injectable } from "@angular/core";
import { BehaviorSubject, Observable } from "rxjs";

export interface ParkingSlot {
  id: number;
  number: string;
  type: 'Standart' | 'Engelli' | 'VIP' | 'Elektrikli Araç';
  isOccupied: boolean;
  vehiclePlate?: string;
  entryTime?: Date;
  isActive: boolean;
}

export interface Vehicle {
  id: number;
  plate: string;
  brand?: string;
  model?: string;
  color?: string;
  slotId?: number;
  entryTime?: Date;
  exitTime?: Date;
  fee?: number;
  status: 'parked' | 'exited';
}

export interface ParkingLot {
  id: number;
  name: string;
  address: string;
  totalSlots: number;
  availableSlots: number;
  hourlyRate: number;
  isActive: boolean;
}

export interface Transaction {
  id: number;
  vehiclePlate: string;
  slotNumber: string;
  entryTime: Date;
  exitTime: Date;
  duration: number; // dakika
  fee: number;
  paymentStatus: 'paid' | 'unpaid';
}

@Injectable({
  providedIn: "root",
})
export class Parking {
  private slotsSubject = new BehaviorSubject<ParkingSlot[]>([
    { id: 1, number: "A-01", type: 'Standart', isOccupied: false, isActive: true },
    { id: 2, number: "A-02", type: 'Standart', isOccupied: true, vehiclePlate: "34 ABC 123", entryTime: new Date(Date.now() - 2 * 60 * 60 * 1000), isActive: true },
    { id: 3, number: "A-03", type: 'Engelli', isOccupied: false, isActive: true },
    { id: 4, number: "B-01", type: 'VIP', isOccupied: false, isActive: true },
    { id: 5, number: "B-02", type: 'Elektrikli Araç', isOccupied: false, isActive: true },
    { id: 6, number: "B-03", type: 'Standart', isOccupied: true, vehiclePlate: "06 XYZ 789", entryTime: new Date(Date.now() - 45 * 60 * 1000), isActive: true },
    { id: 7, number: "C-01", type: 'Standart', isOccupied: false, isActive: true },
    { id: 8, number: "C-02", type: 'Standart', isOccupied: false, isActive: true },
  ]);

  private vehiclesSubject = new BehaviorSubject<Vehicle[]>([
    { id: 1, plate: "34 ABC 123", brand: "Toyota", model: "Corolla", color: "Beyaz", slotId: 2, entryTime: new Date(Date.now() - 2 * 60 * 60 * 1000), status: 'parked' },
    { id: 2, plate: "06 XYZ 789", brand: "Honda", model: "Civic", color: "Siyah", slotId: 6, entryTime: new Date(Date.now() - 45 * 60 * 1000), status: 'parked' },
  ]);

  private transactionsSubject = new BehaviorSubject<Transaction[]>([
    { id: 1, vehiclePlate: "35 DEF 456", slotNumber: "A-01", entryTime: new Date(Date.now() - 24 * 60 * 60 * 1000), exitTime: new Date(Date.now() - 23 * 60 * 60 * 1000), duration: 60, fee: 50, paymentStatus: 'paid' },
    { id: 2, vehiclePlate: "34 GHI 789", slotNumber: "B-01", entryTime: new Date(Date.now() - 12 * 60 * 60 * 1000), exitTime: new Date(Date.now() - 11 * 60 * 60 * 1000), duration: 60, fee: 50, paymentStatus: 'paid' },
  ]);

  private parkingLotSubject = new BehaviorSubject<ParkingLot>({
    id: 1,
    name: "İGA Otopark",
    address: "İstanbul Havalimanı",
    totalSlots: 8,
    availableSlots: 6,
    hourlyRate: 50,
    isActive: true
  });

  slots$: Observable<ParkingSlot[]> = this.slotsSubject.asObservable();
  vehicles$: Observable<Vehicle[]> = this.vehiclesSubject.asObservable();
  transactions$: Observable<Transaction[]> = this.transactionsSubject.asObservable();
  parkingLot$: Observable<ParkingLot> = this.parkingLotSubject.asObservable();

  // Slot işlemleri
  setOccupied(slotId: number, vehiclePlate: string) {
    const slots = this.slotsSubject.getValue();
    const updated = slots.map((slot) =>
      slot.id === slotId
        ? { ...slot, isOccupied: true, vehiclePlate, entryTime: new Date() }
        : slot
    );
    this.slotsSubject.next(updated);
    this.updateParkingLotStats();
  }

  setFree(slotId: number) {
    const slots = this.slotsSubject.getValue();
    const slot = slots.find(s => s.id === slotId);
    if (slot && slot.vehiclePlate) {
      const entryTime = slot.entryTime || new Date();
      const exitTime = new Date();
      const duration = Math.ceil((exitTime.getTime() - entryTime.getTime()) / (1000 * 60)); // dakika
      const fee = this.calculateFee(duration);
      
      // Transaction ekle
      const transactions = this.transactionsSubject.getValue();
      const newTransaction: Transaction = {
        id: transactions.length + 1,
        vehiclePlate: slot.vehiclePlate,
        slotNumber: slot.number,
        entryTime: entryTime,
        exitTime: exitTime,
        duration: duration,
        fee: fee,
        paymentStatus: 'paid'
      };
      this.transactionsSubject.next([...transactions, newTransaction]);

      // Vehicle'ı güncelle
      const vehicles = this.vehiclesSubject.getValue();
      const vehicle = vehicles.find(v => v.plate === slot.vehiclePlate && v.status === 'parked');
      if (vehicle) {
        const updatedVehicles = vehicles.map(v => 
          v.id === vehicle.id 
            ? { ...v, exitTime, fee, status: 'exited' as const }
            : v
        );
        this.vehiclesSubject.next(updatedVehicles);
      }
    }

    const updated = slots.map((slot) =>
      slot.id === slotId
        ? { ...slot, isOccupied: false, vehiclePlate: undefined, entryTime: undefined }
        : slot
    );
    this.slotsSubject.next(updated);
    this.updateParkingLotStats();
  }

  getAvailableSlots(): ParkingSlot[] {
    return this.slotsSubject.getValue().filter((slot) => !slot.isOccupied && slot.isActive);
  }

  getOccupiedSlots(): ParkingSlot[] {
    return this.slotsSubject.getValue().filter((slot) => slot.isOccupied);
  }

  // Vehicle işlemleri
  addVehicle(vehicle: Omit<Vehicle, 'id' | 'status'>) {
    const vehicles = this.vehiclesSubject.getValue();
    const newVehicle: Vehicle = {
      ...vehicle,
      id: vehicles.length + 1,
      status: 'parked',
      entryTime: new Date()
    };
    this.vehiclesSubject.next([...vehicles, newVehicle]);
  }

  getParkedVehicles(): Vehicle[] {
    return this.vehiclesSubject.getValue().filter(v => v.status === 'parked');
  }

  // Ücret hesaplama
  calculateFee(durationMinutes: number): number {
    const hourlyRate = this.parkingLotSubject.getValue().hourlyRate;
    const hours = Math.ceil(durationMinutes / 60);
    return hours * hourlyRate;
  }

  // İstatistikler
  getStats() {
    const slots = this.slotsSubject.getValue();
    const vehicles = this.vehiclesSubject.getValue();
    const transactions = this.transactionsSubject.getValue();
    
    const totalSlots = slots.filter(s => s.isActive).length;
    const occupiedSlots = slots.filter(s => s.isOccupied).length;
    const availableSlots = totalSlots - occupiedSlots;
    const occupancyRate = totalSlots > 0 ? (occupiedSlots / totalSlots) * 100 : 0;
    
    const todayTransactions = transactions.filter(t => {
      const today = new Date();
      return t.exitTime.toDateString() === today.toDateString();
    });
    
    const todayRevenue = todayTransactions.reduce((sum, t) => sum + t.fee, 0);
    const totalRevenue = transactions.reduce((sum, t) => sum + t.fee, 0);

    return {
      totalSlots,
      occupiedSlots,
      availableSlots,
      occupancyRate: Math.round(occupancyRate),
      parkedVehicles: vehicles.filter(v => v.status === 'parked').length,
      todayTransactions: todayTransactions.length,
      todayRevenue,
      totalRevenue
    };
  }

  // Otopark lot güncelleme
  private updateParkingLotStats() {
    const slots = this.slotsSubject.getValue();
    const lot = this.parkingLotSubject.getValue();
    const availableSlots = slots.filter(s => !s.isOccupied && s.isActive).length;
    
    this.parkingLotSubject.next({
      ...lot,
      availableSlots,
      totalSlots: slots.filter(s => s.isActive).length
    });
  }

  // Slot tanımları
  addSlot(slot: Omit<ParkingSlot, 'id' | 'isOccupied' | 'vehiclePlate' | 'entryTime'>) {
    const slots = this.slotsSubject.getValue();
    const newSlot: ParkingSlot = {
      ...slot,
      id: slots.length + 1,
      isOccupied: false
    };
    this.slotsSubject.next([...slots, newSlot]);
    this.updateParkingLotStats();
  }

  updateSlot(slotId: number, updates: Partial<ParkingSlot>) {
    const slots = this.slotsSubject.getValue();
    const updated = slots.map(s => 
      s.id === slotId ? { ...s, ...updates } : s
    );
    this.slotsSubject.next(updated);
    this.updateParkingLotStats();
  }

  deleteSlot(slotId: number) {
    const slots = this.slotsSubject.getValue();
    const updated = slots.filter(s => s.id !== slotId);
    this.slotsSubject.next(updated);
    this.updateParkingLotStats();
  }
}
