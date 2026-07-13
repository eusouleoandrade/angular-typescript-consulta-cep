import { Component, ElementRef, ViewChild, computed, effect, inject, signal } from '@angular/core';

import { CepService } from '../../../../core/cep/cep.service';
import { normalizeCep } from '../../../../shared/utils/cep.utils';

@Component({
  selector: 'app-cep-form',
  standalone: true,
  templateUrl: './cep-form.component.html',
  styleUrl: './cep-form.component.scss',
})
export class CepFormComponent {
  private readonly cepService = inject(CepService);

  @ViewChild('cepInput') private readonly cepInput?: ElementRef<HTMLInputElement>;

  protected readonly cepDigits = signal('');
  protected readonly queryState = this.cepService.queryState;
  protected readonly cepHelpId = 'cep-help';
  protected readonly cepErrorId = 'cep-error';

  protected readonly formattedCep = computed(() => formatCep(this.cepDigits()));
  protected readonly validationError = computed(() => {
    const state = this.queryState();

    return state.kind === 'error' && state.errorKind === 'validation' ? state.message : '';
  });
  protected readonly describedBy = computed(() =>
    this.validationError() ? `${this.cepHelpId} ${this.cepErrorId}` : this.cepHelpId,
  );
  protected readonly isInvalid = computed(() => this.validationError().length > 0);

  constructor() {
    effect(() => {
      const state = this.queryState();

      if (state.kind !== 'error' || state.errorKind !== 'validation') {
        return;
      }

      queueMicrotask(() => this.cepInput?.nativeElement.focus());
    });
  }

  protected onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const selectionStart = input.selectionStart ?? input.value.length;
    const digitPosition = normalizeCep(input.value.slice(0, selectionStart)).length;

    this.cepDigits.set(normalizeCep(input.value).slice(0, 8));
    input.value = this.formattedCep();
    setCaretAfterDigit(input, digitPosition);
  }

  protected onPaste(event: ClipboardEvent): void {
    if (!event.clipboardData) {
      return;
    }

    event.preventDefault();
    const input = event.target as HTMLInputElement;
    const selectionStart = input.selectionStart ?? input.value.length;
    const selectionEnd = input.selectionEnd ?? selectionStart;
    const pastedValue = event.clipboardData.getData('text');
    const valueBeforeSelection = input.value.slice(0, selectionStart);
    const valueAfterSelection = input.value.slice(selectionEnd);
    const nextValue = `${valueBeforeSelection}${pastedValue}${valueAfterSelection}`;
    const digitPosition = normalizeCep(`${valueBeforeSelection}${pastedValue}`).length;

    this.cepDigits.set(normalizeCep(nextValue).slice(0, 8));
    input.value = this.formattedCep();
    setCaretAfterDigit(input, digitPosition);
  }

  protected onEnter(event: Event): void {
    event.preventDefault();
    this.submit();
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.submit();
  }

  private submit(): void {
    this.cepService.submit(this.cepDigits());
  }
}

function formatCep(digits: string): string {
  const normalized = digits.slice(0, 8);

  if (normalized.length <= 5) {
    return normalized;
  }

  return `${normalized.slice(0, 5)}-${normalized.slice(5)}`;
}

function setCaretAfterDigit(input: HTMLInputElement, digitPosition: number): void {
  const boundedDigitPosition = Math.min(digitPosition, normalizeCep(input.value).length);
  const caretPosition = boundedDigitPosition > 5 ? boundedDigitPosition + 1 : boundedDigitPosition;

  input.setSelectionRange(caretPosition, caretPosition);
}
