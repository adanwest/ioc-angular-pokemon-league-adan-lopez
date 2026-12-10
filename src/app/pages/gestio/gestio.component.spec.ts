import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Gestio } from './gestio.component';

describe('Gestio', () => {
  let component: Gestio;
  let fixture: ComponentFixture<Gestio>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Gestio],
    }).compileComponents();

    fixture = TestBed.createComponent(Gestio);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
