import { PgDBConnection } from '../library/db.mjs';

/**
 * Model for the project_volunteer join table (many-to-many: users <-> projects, W06).
 * One row per volunteer sign-up; users add and remove their own rows.
 */
class ProjectVolunteersModel extends PgDBConnection {
  /** Table this model owns, and the tables it references by foreign key. */
  static tableName = 'project_volunteer';
  static requires = ['users', 'project'];
  /** No default rows: sign-ups are made by logged-in users on the site. */
  static seeded = false;
  constructor() {
    super('project_volunteer');
  }

  /** Sign a user up for a project. True when added, false when they were already signed up. */
  async addVolunteer(userId, projectId) {
    const result = await this.query({
      querySQLPath: 'insertProjectVolunteer.sql',
      params: [userId, projectId],
    });
    return result.rows.length > 0;
  }

  /** Remove a user from a project. True when removed, false when they were not signed up. */
  async removeVolunteer(userId, projectId) {
    const result = await this.query({
      querySQLPath: 'deleteProjectVolunteer.sql',
      params: [userId, projectId],
    });
    return result.rows.length > 0;
  }

  /** Every project the user volunteers for (with its date and organization), soonest first. */
  async getProjectsByVolunteer(userId) {
    return (await this.query({ querySQLPath: 'getProjectsByVolunteer.sql', params: [userId] }))
      .rows;
  }

  /** True when the user is signed up for the project (the project page uses this). */
  async isVolunteering(userId, projectId) {
    const result = await this.query({
      querySQLPath: 'isVolunteering.sql',
      params: [userId, projectId],
    });
    return result.rows[0].is_volunteering;
  }

  async count() {
    return Number(
      (await this.executeQuery({ querySQLPath: 'countProjectVolunteer.sql' })).rows[0].count
    );
  }
  async hasData() {
    return (await this.executeQuery({ querySQLPath: 'hasProjectVolunteerData.sql' })).rows[0]
      .has_data;
  }
  async create() {
    await this.executeQuery({ querySQLPath: 'createProjectVolunteer.sql' });
    return true;
  }
  /** Never called (seeded = false); present so every model has the same lifecycle methods. */
  async defaultLoad() {
    return true;
  }
  /** Nothing references project_volunteer, so a plain truncate is always safe. */
  async truncate() {
    await this.executeQuery({ querySQLPath: 'truncateProjectVolunteer.sql' });
    return true;
  }
  async drop() {
    await this.executeQuery({ querySQLPath: 'dropProjectVolunteer.sql' });
    return true;
  }
}

// Order 7 (last): references users (order 6) and project (order 2).
PgDBConnection.registerProvisioner(7, ProjectVolunteersModel);

/** Function-style aliases, like the other models' course-named exports. */
const addVolunteer = (userId, projectId) =>
  new ProjectVolunteersModel().addVolunteer(userId, projectId);
const removeVolunteer = (userId, projectId) =>
  new ProjectVolunteersModel().removeVolunteer(userId, projectId);
const getProjectsByVolunteer = (userId) =>
  new ProjectVolunteersModel().getProjectsByVolunteer(userId);

export { ProjectVolunteersModel, addVolunteer, removeVolunteer, getProjectsByVolunteer };
