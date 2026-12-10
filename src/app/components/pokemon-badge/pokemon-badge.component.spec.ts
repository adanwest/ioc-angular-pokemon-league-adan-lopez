import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PokemonBadgeComponent } from './pokemon-badge.component';
import { provideRouter } from '@angular/router';

describe('PokemonBadgeComponent', () => {
  let component: PokemonBadgeComponent;
  let fixture: ComponentFixture<PokemonBadgeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PokemonBadgeComponent],
      providers: [provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(PokemonBadgeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});