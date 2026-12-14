import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PmsRequestFormModalComponent } from './pms-request-form-modal.component';

describe('PmsRequestFormModalComponent', () => {
  let component: PmsRequestFormModalComponent;
  let fixture: ComponentFixture<PmsRequestFormModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PmsRequestFormModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PmsRequestFormModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
