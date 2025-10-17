import { Component, ElementRef, forwardRef, model, ViewChild } from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";

@Component({
    selector: 'app-toggle-visibility',
    templateUrl: './toggle-visibility.component.html',
    styleUrl: './toggle-visibility.component.css',
    providers: [{
        provide: NG_VALUE_ACCESSOR,
        useExisting: forwardRef(() => ToggleVisibilityComponent),
        multi: true
    }]
})
export class ToggleVisibilityComponent implements ControlValueAccessor {
    @ViewChild('checkboxInput') checkboxInput!: ElementRef<HTMLInputElement>
    isPrivate = model(true)
    disabled = model(false)

    private onChange = (value: boolean) => { }
    private onTouched = () => { }

    // control value access
    writeValue(obj: boolean): void {
        if(this.checkboxInput && this.checkboxInput.nativeElement)
            this.checkboxInput.nativeElement.checked = obj
        this.isPrivate.set(obj)
    }

    registerOnChange(fn: (value: boolean) => void): void {
        this.onChange = fn
    }

    registerOnTouched(fn: any): void {
        this.onTouched = fn
    }

    setDisabledState?(isDisabled: boolean): void {
        this.disabled.set(isDisabled)
    }

    //component methods
    onToggle(event: Event) {
        const target = event.target as HTMLInputElement
        const value = target.checked
        this.isPrivate.set(value)
        this.onChange(value)
    }

}