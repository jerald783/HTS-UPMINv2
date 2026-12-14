import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PmsDayScheduleModalComponent } from './pms-day-schedule-modal.component';

describe('PmsDayScheduleModalComponent', () => {
  let component: PmsDayScheduleModalComponent;
  let fixture: ComponentFixture<PmsDayScheduleModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PmsDayScheduleModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PmsDayScheduleModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
