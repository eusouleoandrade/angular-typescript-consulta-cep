import { TestBed } from '@angular/core/testing';

import { ConsultaComponent } from './consulta.component';

describe('ConsultaComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConsultaComponent],
    }).compileComponents();
  });

  it('renders the CEP form in the consultation surface', () => {
    const fixture = TestBed.createComponent(ConsultaComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain('Buscar endereço');
    expect(compiled.querySelector('app-cep-form')).not.toBeNull();
  });
});
