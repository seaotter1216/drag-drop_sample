namespace App {
  export interface Validatable {
    target: string | number;
    required: boolean;
    maxLength?: number;
    minLength?: number;
    max?: number; // number 타입 검증시 필요
    min?: number; // number 타입 검증시 필요
  }

  export function validate(input: Validatable): boolean {
    let result = true;
    if (input.required) {
      result = result && input.target.toString().trim().length !== 0;
    }
    if (input.maxLength != null && typeof input.target === "string") {
      result = result && input.target.trim().length <= input.maxLength;
    }
    if (input.minLength != null && typeof input.target === "string") {
      result = result && input.target.trim().length >= input.minLength;
    }
    if (input.max != null && typeof input.target === "number") {
      result = result && input.target <= input.max;
    }
    if (input.min != null && typeof input.target === "number") {
      result = result && input.target >= input.min;
    }
    return result;
  }
}
