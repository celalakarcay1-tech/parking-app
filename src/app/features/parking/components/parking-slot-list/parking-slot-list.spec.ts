import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ParkingSlotList } from './parking-slot-list';

describe('ParkingSlotList', () => {
  let component: ParkingSlotList;
  let fixture: ComponentFixture<ParkingSlotList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ParkingSlotList]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ParkingSlotList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
