import { NgIf } from "@angular/common";
import { Component, ElementRef, forwardRef, HostListener, input, model, OnDestroy, OnInit, output, ViewChild, ViewRef } from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR, ReactiveFormsModule } from "@angular/forms";
import { Subject } from "rxjs";

@Component({
    selector: 'app-combo-box',
    templateUrl: './combobox.component.html',
    styleUrl: './combobox.component.css',
    imports: [NgIf, ReactiveFormsModule],
    providers: [{
        provide: NG_VALUE_ACCESSOR,
        useExisting: forwardRef(() => ComboBoxComponent),
        multi: true
    }]
})
export class ComboBoxComponent implements OnInit, OnDestroy, ControlValueAccessor {
    options = input<string[]>([])
    placeholder = input<string>('Type category name ...')
    maxLength = input<number>(30)
    disabled = model(false)

    @ViewChild('inputRef') inputRef!: ElementRef<HTMLInputElement>
    @ViewChild('comboContainer') comboContainer!: ElementRef<HTMLDivElement>

    displayValue: string = ''
    filteredOptions: string[] = []
    selectedIndex: number = -1
    isOpen = false
    isInvalid = false

    private destroy$ = new Subject<void>()
    private value = ''

    private onChange = (value: string) => { }
    private onTouched = () => { }

    ngOnInit(): void {
        this.filteredOptions = [...this.options()]
    }

    ngOnDestroy(): void {
        this.destroy$.next()
        this.destroy$.complete()
    }

    // control value accessor methods
    writeValue(obj: any): void {
        this.value = typeof (obj) == 'string' ? obj : ''
        this.displayValue = this.value
    }

    registerOnChange(fn: (value: string) => void): void {
        this.onChange = fn
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn
    }

    setDisabledState?(isDisabled: boolean): void {
        this.disabled.set(isDisabled)
    }

    // component methods
    onInput(e: Event) {
        var input = e.target as HTMLInputElement
        this.displayValue = input.value
        this.filterOptions()
        this.updateValue(this.displayValue)
        this.showDropdown()
    }

    onKeyDown(event: KeyboardEvent) {
        switch (event.key) {
            case 'ArrowDown':
                event.preventDefault()
                if (!this.isOpen) {
                    this.showDropdown()
                } else {
                    this.selectedIndex = Math.min(
                        this.selectedIndex + 1,
                        this.filteredOptions.length - 1
                    )
                }
                return;
            case 'ArrowUp':
                event.preventDefault()
                this.selectedIndex = Math.max(
                    this.selectedIndex - 1, -1
                )
                return;
            case 'Enter':
                event.preventDefault()
                if (this.selectedIndex >= 0 && this.filteredOptions.length > 0) {
                    this.selectOption(this.filteredOptions[this.selectedIndex]);
                }
                this.hideDropdown()
                break;
            case 'Escape':
                this.hideDropdown()
                break;
            case 'Tab':
                this.hideDropdown()
                break;
        }
    }

    onFocus() {
        if (!this.disabled) {
            this.showDropdown()
        }
    }

    onBlur() {
        setTimeout(() => {
            this.hideDropdown()
            this.onTouched()
        }, 150)
    }

    selectOption(option: string) {
        this.displayValue = option
        this.updateValue(option)
        this.hideDropdown()
    }

    toggleDropdown() {
        if (this.disabled()) return
        if (this.isOpen) {
            this.hideDropdown()
        } else {
            this.showDropdown()
            this.inputRef.nativeElement.focus()
        }
    }

    showDropdown() {
        if (this.disabled()) return
        this.isOpen = true
        this.filterOptions()
    }

    hideDropdown() {
        this.isOpen = false
        this.selectedIndex = -1
    }

    private filterOptions() {
        const query = this.displayValue.toLowerCase()
        if(query.length <= 0) 
            this.filteredOptions = [...this.options()]
        else
        this.filteredOptions = this.options().filter(o =>
            o.toLowerCase().includes(query)
        )
        this.selectedIndex = -1
    }

    private updateValue(newvalue: string) {
        if (newvalue != this.value) {
            this.value = newvalue
            this.onChange(this.value)
        }
    }

    @HostListener('document:click', ['$event'])
    onDocumentClick() {

    }

    setInvalid(invalid: boolean): void {
        this.isInvalid = invalid;
    }

}