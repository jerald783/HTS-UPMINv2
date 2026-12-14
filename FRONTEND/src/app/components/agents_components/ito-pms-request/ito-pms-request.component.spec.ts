import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItoPmsRequestComponent } from './ito-pms-request.component';

describe('ItoPmsRequestComponent', () => {
  let component: ItoPmsRequestComponent;
  let fixture: ComponentFixture<ItoPmsRequestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ItoPmsRequestComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItoPmsRequestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
