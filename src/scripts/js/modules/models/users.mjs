import bcrypt from 'bcrypt';
import { PgDBConnection } from '../library/db.mjs';

/** Model for the users table: registration, login checks and the admin users list. */
class UsersModel extends PgDBConnection {
  /** Table this model owns, and the tables it references by foreign key. */
  static tableName = 'users';
  static requires = ['roles'];
  /** No default rows: accounts are created through /register, so every password is hashed. */
  static seeded = false;
  constructor() {
    super('users');
  }

  /** Insert a new account with the default 'user' role; returns its user_id (Part 3). */
  async createUser(name, email, passwordHash) {
    const defaultRole = 'user';
    const result = await this.query({
      querySQLPath: 'insertUser.sql',
      params: [name, email, passwordHash, defaultRole],
    });
    if (result.rows.length === 0) {
      throw new Error('Failed to create user');
    }
    if (process.env.ENABLE_SQL_LOGGING === 'true') {
      console.log('Created new user with ID:', result.rows[0].user_id);
    }
    return result.rows[0].user_id;
  }

  /** The user with this email, including password_hash, or null (Part 4). */
  async findUserByEmail(email) {
    const result = await this.query({ querySQLPath: 'findUserByEmail.sql', params: [email] });
    return result.rows.length > 0 ? result.rows[0] : null;
  }

  /** True when the plain-text password matches the stored bcrypt hash (Part 4). */
  async verifyPassword(password, passwordHash) {
    return bcrypt.compare(password, passwordHash);
  }

  /** The user without password_hash when email and password match; otherwise null (Part 4). */
  async authenticateUser(email, password) {
    const user = await this.findUserByEmail(email);
    if (!user) {
      return null;
    }
    if (!(await this.verifyPassword(password, user.password_hash))) {
      return null;
    }
    const safeUser = { ...user };
    delete safeUser.password_hash; // never put the hash in the session
    return safeUser;
  }

  /** Every registered user with their role name, never the password hash (Part 6). */
  async getAllUsers() {
    return (await this.query({ querySQLPath: 'getAllUsers.sql' })).rows;
  }

  async count() {
    return Number((await this.executeQuery({ querySQLPath: 'countUsers.sql' })).rows[0].count);
  }
  async hasData() {
    return (await this.executeQuery({ querySQLPath: 'hasUsersData.sql' })).rows[0].has_data;
  }
  async create() {
    await this.executeQuery({ querySQLPath: 'createUsers.sql' });
    return true;
  }
  /** Never called (seeded = false); present so every model has the same lifecycle methods. */
  async defaultLoad() {
    return true;
  }
  /** Fails while project_volunteer references users; use cascadeTruncate or PgDBConnection.truncateAll(). */
  async truncate() {
    await this.executeQuery({ querySQLPath: 'truncateUsers.sql' });
    return true;
  }
  /** Deletes every registered account and also empties project_volunteer (every sign-up). */
  async cascadeTruncate() {
    await this.executeQuery({ querySQLPath: 'cascadeTruncateUsers.sql' });
    return true;
  }
  /** Drop project_volunteer first (or use PgDBConnection.dropAll(), which drops in the right order). */
  async drop() {
    await this.executeQuery({ querySQLPath: 'dropUsers.sql' });
    return true;
  }
}

// Order 6: references roles (order 5); project_volunteer (order 7) references it.
PgDBConnection.registerProvisioner(6, UsersModel);

/**
 * Function-style aliases matching the course's model functions (createUser, authenticateUser).
 * findUserByEmail and verifyPassword stay internal, as the course asks.
 */
const createUser = (name, email, passwordHash) =>
  new UsersModel().createUser(name, email, passwordHash);
const authenticateUser = (email, password) => new UsersModel().authenticateUser(email, password);
const getAllUsers = () => new UsersModel().getAllUsers();

export { UsersModel, createUser, authenticateUser, getAllUsers };
