/**
 * Authentication Service Tests
 */

const AuthService = require('../../src/services/authService');

describe('AuthService', () => {
  describe('Password Hashing', () => {
    it('should hash password', () => {
      const password = 'TestPassword123!';
      const hash = AuthService.hashPassword(password);

      expect(hash).toBeDefined();
      expect(hash).toContain(':');
    });

    it('should verify correct password', () => {
      const password = 'TestPassword123!';
      const hash = AuthService.hashPassword(password);
      const isValid = AuthService.verifyPassword(password, hash);

      expect(isValid).toBe(true);
    });

    it('should reject incorrect password', () => {
      const password = 'TestPassword123!';
      const wrongPassword = 'WrongPassword123!';
      const hash = AuthService.hashPassword(password);
      const isValid = AuthService.verifyPassword(wrongPassword, hash);

      expect(isValid).toBe(false);
    });
  });

  describe('JWT Token', () => {
    it('should generate JWT token', () => {
      const user = {
        id: 'user-123',
        email: 'test@example.com',
        role: 'customer'
      };

      const token = AuthService.generateToken(user);

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
    });

    it('should decode JWT token', () => {
      const user = {
        id: 'user-123',
        email: 'test@example.com',
        role: 'customer'
      };

      const token = AuthService.generateToken(user);
      const decoded = require('jsonwebtoken').decode(token);

      expect(decoded.id).toBe(user.id);
      expect(decoded.email).toBe(user.email);
      expect(decoded.role).toBe(user.role);
    });
  });
});
