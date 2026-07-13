import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { QueryState } from '../../../../core/cep/cep.model';
import { CepService } from '../../../../core/cep/cep.service';
import { CepFormComponent } from './cep-form.component';

class CepServiceMock {
  readonly queryState = signal<QueryState>({ kind: 'idle' });
  readonly submit = vi.fn();
}

describe('CepFormComponent', () => {
  let cepService: CepServiceMock;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CepFormComponent],
      providers: [{ provide: CepService, useClass: CepServiceMock }],
    }).compileComponents();

    cepService = TestBed.inject(CepService) as unknown as CepServiceMock;
  });

  function createComponent() {
    const fixture = TestBed.createComponent(CepFormComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('renders the CEP label, help text and accessible attributes', () => {
    const fixture = createComponent();
    const compiled = fixture.nativeElement as HTMLElement;
    const input = compiled.querySelector('input') as HTMLInputElement;

    expect(compiled.querySelector('label')?.textContent).toContain('CEP');
    expect(compiled.querySelector('.cep-help')?.textContent).toContain(
      'Digite um CEP com 8 números.',
    );
    expect(input.getAttribute('inputmode')).toBe('numeric');
    expect(input.getAttribute('autocomplete')).toBe('postal-code');
    expect(input.getAttribute('aria-describedby')).toBe('cep-help');
    expect(input.getAttribute('aria-invalid')).toBeNull();
  });

  it('sanitizes input and formats the visual CEP mask', () => {
    const fixture = createComponent();
    const compiled = fixture.nativeElement as HTMLElement;
    const input = compiled.querySelector('input') as HTMLInputElement;

    input.value = '12.345-678abc';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(input.value).toBe('12345-678');
  });

  it('sanitizes pasted content and keeps the digits only', () => {
    const fixture = createComponent();
    const compiled = fixture.nativeElement as HTMLElement;
    const input = compiled.querySelector('input') as HTMLInputElement;
    const pasteEvent = new Event('paste', { bubbles: true, cancelable: true }) as ClipboardEvent;

    Object.defineProperty(pasteEvent, 'clipboardData', {
      value: {
        getData: () => 'ab12345-678cd',
      },
    });

    input.dispatchEvent(pasteEvent);
    fixture.detectChanges();

    expect(input.value).toBe('12345-678');
  });

  it('inserts pasted digits at the current selection without discarding existing content', () => {
    const fixture = createComponent();
    const compiled = fixture.nativeElement as HTMLElement;
    const input = compiled.querySelector('input') as HTMLInputElement;

    input.value = '12345';
    input.dispatchEvent(new Event('input'));
    input.setSelectionRange(5, 5);

    const pasteEvent = new Event('paste', { bubbles: true, cancelable: true }) as ClipboardEvent;
    Object.defineProperty(pasteEvent, 'clipboardData', {
      value: {
        getData: () => '678',
      },
    });

    input.dispatchEvent(pasteEvent);
    fixture.detectChanges();

    expect(input.value).toBe('12345-678');
    expect(input.selectionStart).toBe(9);
  });

  it('lets the browser handle paste when clipboard data is unavailable', () => {
    const fixture = createComponent();
    const compiled = fixture.nativeElement as HTMLElement;
    const input = compiled.querySelector('input') as HTMLInputElement;

    input.value = '12345';
    input.dispatchEvent(new Event('input'));

    const pasteEvent = new Event('paste', { bubbles: true, cancelable: true });
    input.dispatchEvent(pasteEvent);

    expect(pasteEvent.defaultPrevented).toBe(false);
    expect(input.value).toBe('12345');
  });

  it('preserves the logical caret position when editing in the middle of a masked CEP', () => {
    const fixture = createComponent();
    const compiled = fixture.nativeElement as HTMLElement;
    const input = compiled.querySelector('input') as HTMLInputElement;

    input.value = '12345-678';
    input.setSelectionRange(2, 2);
    input.value = '129345-678';
    input.setSelectionRange(3, 3);
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(input.value).toBe('12934-567');
    expect(input.selectionStart).toBe(3);
  });

  it('submits the normalized CEP on button click and Enter', () => {
    const fixture = createComponent();
    const compiled = fixture.nativeElement as HTMLElement;
    const input = compiled.querySelector('input') as HTMLInputElement;
    const button = compiled.querySelector('button') as HTMLButtonElement;

    input.value = '12345-678';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    button.click();
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));

    expect(cepService.submit).toHaveBeenCalledTimes(2);
    expect(cepService.submit).toHaveBeenNthCalledWith(1, '12345678');
    expect(cepService.submit).toHaveBeenNthCalledWith(2, '12345678');
  });

  it('binds validation errors to aria-describedby and returns focus to the input', async () => {
    const fixture = createComponent();
    const compiled = fixture.nativeElement as HTMLElement;
    const input = compiled.querySelector('input') as HTMLInputElement;
    const focusSpy = vi.spyOn(input, 'focus');

    cepService.queryState.set({
      kind: 'error',
      errorKind: 'validation',
      message: 'Digite um CEP com 8 números.',
    });
    fixture.detectChanges();
    await fixture.whenStable();

    expect(input.getAttribute('aria-describedby')).toBe('cep-help cep-error');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(compiled.querySelector('.cep-error')?.textContent).toContain(
      'Digite um CEP com 8 números.',
    );
    expect(focusSpy).toHaveBeenCalled();
  });

  it('returns focus again for consecutive validation errors with the same message', async () => {
    const fixture = createComponent();
    const compiled = fixture.nativeElement as HTMLElement;
    const input = compiled.querySelector('input') as HTMLInputElement;
    const focusSpy = vi.spyOn(input, 'focus');
    const validationError: QueryState = {
      kind: 'error',
      errorKind: 'validation',
      message: 'Digite um CEP com 8 números.',
    };

    cepService.queryState.set(validationError);
    fixture.detectChanges();
    await fixture.whenStable();

    focusSpy.mockClear();
    cepService.queryState.set({ ...validationError });
    fixture.detectChanges();
    await fixture.whenStable();

    expect(focusSpy).toHaveBeenCalledOnce();
  });

  it('preserves the typed CEP when validation fails', async () => {
    const fixture = createComponent();
    const compiled = fixture.nativeElement as HTMLElement;
    const input = compiled.querySelector('input') as HTMLInputElement;

    input.value = '12345-678';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    cepService.queryState.set({
      kind: 'error',
      errorKind: 'validation',
      message: 'Digite um CEP com 8 números.',
    });
    fixture.detectChanges();
    await fixture.whenStable();

    expect(input.value).toBe('12345-678');
  });
});
