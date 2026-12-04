import { BadRequestException } from '@nestjs/common';
import {
  inputObject,
  textField,
  optionalText,
  positiveInteger,
} from './input';

describe('Input Validation Functions', () => {
  describe('inputObject', () => {
    it('should accept a valid object', () => {
      expect(inputObject({ name: 'Test' })).toEqual({ name: 'Test' });
    });
  });
});


it('should reject null', () => {
  expect(() => inputObject(null)).toThrow(BadRequestException);
});

it('should reject arrays', () => {
  expect(() => inputObject([])).toThrow(BadRequestException);
});

it('should return trimmed text', () => {
  expect(textField({ name: ' Test ' }, 'name')).toBe('Test');
});

it('should reject non-string values', () => {
  expect(() => textField({ name: 123 }, 'name')).toThrow(BadRequestException);
});

it('should reject text exceeding maximum length', () => {
  expect(() => textField({ name: 'A'.repeat(121) }, 'name'))
    .toThrow(BadRequestException);
});

describe('optionalText', () => {
  it('should return trimmed text', () => {
    expect(optionalText({ name: ' Test ' }, 'name')).toBe('Test');
  });
});

it('should return empty string when optional field is missing', () => {
  expect(optionalText({}, 'name')).toBe('');
});

it('should return undefined when optional field is null', () => {
  expect(optionalText({ name: null }, 'name')).toBe('');
});

it('should return empty string when optional field is an empty string', () => {
  expect(optionalText({ name: '' }, 'name')).toBe('');
});

it('should return undefined when optional field is undefined', () => {
  expect(optionalText({ name: undefined }, 'name')).toBe('');
});

it('should return trimmed text for optional field', () => {
  expect(optionalText({ name: '  John  ' }, 'name')).toBe('John');
});

it('should reject non-string values in optionalText', () => {
  expect(() => optionalText({ name: 123 }, 'name'))
    .toThrow(BadRequestException);
});

it('should return a valid positive integer', () => {
  expect(positiveInteger({ age: 25 }, 'age')).toBe(25);
});

it('should reject zero as a positive integer', () => {
  expect(() => positiveInteger({ age: 0 }, 'age'))
    .toThrow(BadRequestException);
});


it('should reject negative numbers as a positive integer', () => {
  expect(() => positiveInteger({ age: -5 }, 'age'))
    .toThrow(BadRequestException);
});