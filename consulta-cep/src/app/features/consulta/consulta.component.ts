import { Component } from '@angular/core';

import { CepFormComponent } from './components/cep-form/cep-form.component';

@Component({
  selector: 'app-consulta',
  standalone: true,
  imports: [CepFormComponent],
  templateUrl: './consulta.component.html',
  styleUrl: './consulta.component.scss',
})
export class ConsultaComponent {}
