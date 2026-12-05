import bcrypt from 'bcrypt';
import { body } from 'express-validator';
import { BaseController } from '../library/baseController.mjs';
import { UsersModel } from '../models/users.mjs';
import { ProjectVolunteersModel } from '../models/projectVolunteers.mjs';

class UsersController extends BaseController {
  /** Server-side validation for the registration form. Limits match the users table. */
  static registrationValidation = [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Name is required')
      .isLength({ max: 100 })
      .withMessage('Name cannot exceed 100 characters'),
    body('email')
      .trim()
      .toLowerCase()
      .notEmpty()
      .withMessage('Email is required')
      .isEmail()
      .withMessage('Please provide a valid email address')
      .isLength({ max: 100 })
      .withMessage('Email cannot exceed 100 characters'),
    // 7 is the minimum because the course's admin password, cse340!, has 7 characters.
    // 72 is bcrypt's limit (longer passwords are silently cut off).
    body('password')
      .notEmpty()
      .withMessage('Password is required')
      .isLength({ min: 7, max: 72 })
      .withMessage('Password must be between 7 and 72 characters'),
  ];

  /** Server-side validation for the login form (same email clean-up as registration). */
  static loginValidation = [
    body('email')
      .trim()
      .toLowerCase()
      .isEmail()
      .withMessage('Please provide a valid email address'),
    body('password').notEmpty().withMessage('Password is required'),
  ];

  /** PostgreSQL error 23505 = unique violation (email is UNIQUE). */
  static #isDuplicate(error) {
    return Boolean(error) && error.code === '23505';
  }

  /**
   * Route guard (W05 learning activity): continue only when someone is logged in.
   * Static so routes.mjs can use it directly: router.get('/dashboard', requireLogin, ...).
   */
  static requireLogin = (req, res, next) => {
    if (!req.session || !req.session.user) {
      req.flash('error', 'You must be logged in to access that page.');
      return res.redirect('/login');
    }
    next();
  };

  /**
   * Middleware factory (W05 team activity): requireRole('admin') returns middleware that continues
   * only for that role. Not logged in -> /login. Logged in without the role -> redirectTo
   * (default '/'; the assignment's users page passes '/dashboard').
   */
  static requireRole =
    (role, redirectTo = '/') =>
    (req, res, next) => {
      if (!req.session || !req.session.user) {
        req.flash('error', 'You must be logged in to access this page.');
        return res.redirect('/login');
      }
      if (req.session.user.role_name !== role) {
        req.flash('error', 'You do not have permission to access this page.');
        return res.redirect(redirectTo);
      }
      next();
    };

  /** The model is passed in (tests can pass a fake); the default is the real model. */
  constructor({
    usersModel = new UsersModel(),
    projectVolunteersModel = new ProjectVolunteersModel(),
  } = {}) {
    super();
    this.usersModel = usersModel;
    this.projectVolunteersModel = projectVolunteersModel;
  }

  // ----- Part 3: registration -----

  showUserRegistrationForm = (_req, res) => {
    res.render('register', { title: 'Register' });
  };

  processUserRegistrationForm = async (req, res) => {
    if (this.flashErrors(req)) {
      return res.redirect('/register');
    }
    const { name, email, password } = req.body;
    try {
      // Hash the password before storing it (10 salt rounds)
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);
      await this.usersModel.createUser(name, email, passwordHash);
      req.flash('success', 'Registration successful! Please log in.');
      res.redirect('/');
    } catch (error) {
      if (UsersController.#isDuplicate(error)) {
        req.flash('error', 'An account with that email already exists.');
      } else {
        console.error('Error registering user:', error);
        req.flash('error', 'An error occurred during registration. Please try again.');
      }
      res.redirect('/register');
    }
  };

  // ----- Part 4: login and logout -----

  showLoginForm = (_req, res) => {
    res.render('login', { title: 'Login' });
  };

  processLoginForm = async (req, res, next) => {
    if (this.flashErrors(req)) {
      return res.redirect('/login');
    }
    const { email, password } = req.body;
    try {
      const user = await this.usersModel.authenticateUser(email, password);
      if (!user) {
        // Same message for unknown email and wrong password, so it doesn't reveal which accounts exist
        req.flash('error', 'Invalid email or password.');
        return res.redirect('/login');
      }
      // New session id at login, so an id handed out before login cannot be reused (session fixation)
      req.session.regenerate((error) => {
        if (error) {
          return next(error);
        }
        req.session.user = user;
        req.flash('success', 'Login successful!');
        if (res.locals.NODE_ENV === 'development') {
          console.log('User logged in:', user);
        }
        res.redirect('/dashboard');
      });
    } catch (error) {
      console.error('Error during login:', error);
      req.flash('error', 'An error occurred during login. Please try again.');
      res.redirect('/login');
    }
  };

  processLogout = (req, res) => {
    // Remove only the user (not the whole session), so the flash message survives the redirect
    if (req.session.user) {
      delete req.session.user;
    }
    req.flash('success', 'Logout successful!');
    res.redirect('/login');
  };

  // ----- Part 4: dashboard (protected by requireLogin) -----

  showDashboard = async (req, res) => {
    const user = req.session.user;
    // W06: the projects this user volunteers for, each with a Remove button on the page
    const volunteerProjects = await this.projectVolunteersModel.getProjectsByVolunteer(
      user.user_id
    );
    res.render('dashboard', {
      title: 'Dashboard',
      name: user.name,
      email: user.email,
      volunteerProjects,
    });
  };

  // ----- Part 6 (assignment): users page (protected by requireRole('admin', '/dashboard')) -----

  showUsersPage = async (_req, res) => {
    const users = await this.usersModel.getAllUsers();
    res.render('users', { title: 'Registered Users', users });
  };
}

export { UsersController };
