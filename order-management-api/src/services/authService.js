/**
 * Authentication Service
 * 
 * Key Concepts:
 * - Password hashing and verification
 * - JWT token generation
 * - User registration and login flows
 * - Security best practices
 */

const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const pool = require('../database/connection');
const { errors } = require('../middleware/errorHandler');

class AuthService {
  /**
   * Hash password using crypto (for demonstration)
   * In production, use bcrypt: npm install bcrypt
   */
  static hashPassword(password) {
    // For production, use bcrypt instead
    // const bcrypt = require('bcrypt');
    // return bcrypt.hash(password, 10);

    // Simple demonstration (NOT for production)
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto
      .pbkdf2Sync(password, salt, 1000, 64, 'sha512')
      .toString('hex');
    return `${salt}:${hash}`;
  }

  /**
   * Verify password
   */
  static verifyPassword(password, hash) {
    const [salt, originalHash] = hash.split(':');
    const newHash = crypto
      .pbkdf2Sync(password, salt, 1000, 64, 'sha512')
      .toString('hex');
    return newHash === originalHash;
  }

  /**
   * Generate JWT token
   */
  static generateToken(user) {
    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
      iat: Math.floor(Date.now() / 1000)
    };

    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRY || '24h' }
    );

    return token;
  }

  /**
   * Register new user
   */
  static async register(userData) {
    try {
      // Check if email already exists
      const [[existingUser]] = await pool.query(
        'SELECT id FROM users WHERE email = ?',
        [userData.email]
      );

      if (existingUser) {
        throw errors.conflict('Email already registered', 'EMAIL_EXISTS');
      }

      // Hash password
      const passwordHash = this.hashPassword(userData.password);
      
      const userId = uuidv4();

      // Insert user
      await pool.query(
        `INSERT INTO users (
          id, email, password_hash, first_name, 
          last_name, phone, role, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          userData.email,
          passwordHash,
          userData.first_name || null,
          userData.last_name || null,
          userData.phone || null,
          'customer', // Default role
          true
        ]
      );

      // Fetch created user
      const [[user]] = await pool.query(
        'SELECT id, email, first_name, last_name, role, created_at FROM users WHERE id = ?',
        [userId]
      );

      // Generate token
      const token = this.generateToken(user);

      return {
        user,
        token,
        message: 'User registered successfully'
      };

    } catch (error) {
      throw error;
    }
  }

  /**
   * Login user
   */
  static async login(email, password) {
    try {
      // Find user by email
      const [[user]] = await pool.query(
        'SELECT id, email, password_hash, first_name, last_name, role, is_active FROM users WHERE email = ?',
        [email]
      );

      if (!user) {
        throw errors.unauthorized('Invalid email or password', 'INVALID_CREDENTIALS');
      }

      if (!user.is_active) {
        throw errors.forbidden('User account is inactive', 'ACCOUNT_INACTIVE');
      }

      // Verify password
      const isPasswordValid = this.verifyPassword(password, user.password_hash);
      
      if (!isPasswordValid) {
        throw errors.unauthorized('Invalid email or password', 'INVALID_CREDENTIALS');
      }

      // Generate token
      const token = this.generateToken(user);

      // Remove password hash from response
      delete user.password_hash;

      return {
        user,
        token,
        message: 'Login successful'
      };

    } catch (error) {
      throw error;
    }
  }

  /**
   * Refresh token
   */
  static async refreshToken(oldToken) {
    try {
      const decoded = jwt.decode(oldToken);
      
      if (!decoded) {
        throw errors.unauthorized('Invalid token', 'INVALID_TOKEN');
      }

      // Get updated user data
      const [[user]] = await pool.query(
        'SELECT id, email, first_name, last_name, role FROM users WHERE id = ?',
        [decoded.id]
      );

      if (!user) {
        throw errors.notFound('User not found');
      }

      // Generate new token
      const newToken = this.generateToken(user);

      return {
        token: newToken,
        message: 'Token refreshed successfully'
      };

    } catch (error) {
      throw error;
    }
  }

  /**
   * Verify email token (for email verification flow)
   */
  static generateEmailVerificationToken(userId) {
    const token = jwt.sign(
      { userId, type: 'email_verification' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    return token;
  }

  /**
   * Verify password reset token
   */
  static generatePasswordResetToken(userId) {
    const token = jwt.sign(
      { userId, type: 'password_reset' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    return token;
  }
}

module.exports = AuthService;
