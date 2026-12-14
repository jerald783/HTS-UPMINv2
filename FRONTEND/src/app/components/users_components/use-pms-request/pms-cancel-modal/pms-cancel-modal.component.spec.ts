import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PmsCancelModalComponent } from './pms-cancel-modal.component';

describe('PmsCancelModalComponent', () => {
  let component: PmsCancelModalComponent;
  let fixture: ComponentFixture<PmsCancelModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PmsCancelModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PmsCancelModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
