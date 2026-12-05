import { PgDBConnection } from '../library/db.mjs';

/** Model for the roles table ('user', 'admin'). Used for provisioning; users joins it by role_id. */
class RolesModel extends PgDBConnection {
  /** Table this model owns, and the tables it references by foreign key (none). */
  static tableName = 'roles';
  static requires = [];
  constructor() {
    super('roles');
  }
  async count() {
    return Number((await this.executeQuery({ querySQLPath: 'countRoles.sql' })).rows[0].count);
  }
  async hasData() {
    return (await this.executeQuery({ querySQLPath: 'hasRolesData.sql' })).rows[0].has_data;
  }
  async create() {
    await this.executeQuery({ querySQLPath: 'createRoles.sql' });
    return true;
  }
  async defaultLoad() {
    await this.executeQuery({ querySQLPath: 'defaultLoadRoles.sql' });
    return true;
  }
  /** Fails while users references roles; use cascadeTruncate or PgDBConnection.truncateAll(). */
  async truncate() {
    await this.executeQuery({ querySQLPath: 'truncateRoles.sql' });
    return true;
  }
  /** Also empties users and project_volunteer: every registered account and sign-up is deleted. */
  async cascadeTruncate() {
    await this.executeQuery({ querySQLPath: 'cascadeTruncateRoles.sql' });
    return true;
  }
  /** Drop users first (or use PgDBConnection.dropAll(), which drops in the right order). */
  async drop() {
    await this.executeQuery({ querySQLPath: 'dropRoles.sql' });
    return true;
  }
}

// Order 5: no prerequisites, but must come before users (order 6), which references it.
PgDBConnection.registerProvisioner(5, RolesModel);

export { RolesModel };
