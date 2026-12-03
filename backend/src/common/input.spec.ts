import { BadRequestException } from '@nestjs/common';
import { inputObject } from './input';

describe('Input Validation Functions', () => {
  describe('inputObject', () => {
    it('should accept a valid object', () => {
      expect(inputObject({ name: 'Test' })).toEqual({ name: 'Test' });
    });
  });
});