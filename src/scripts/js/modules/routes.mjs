import express from 'express';

import { HomeController } from './controllers/index.mjs';
import { OrganizationsController } from './controllers/organizations.mjs';
import { ProjectsController } from './controllers/projects.mjs';
import { CategoriesController } from './controllers/categories.mjs';
import { UsersController } from './controllers/users.mjs';
import { VolunteersController } from './controllers/volunteers.mjs';
import { ErrorController } from './controllers/errors.mjs';

const { requireLogin, requireRole } = UsersController;

class Router extends express.Router {
  static #homeController = new HomeController();
  static #organizationsController = new OrganizationsController();
  static #projectsController = new ProjectsController();
  static #categoriesController = new CategoriesController();
  static #usersController = new UsersController();
  static #volunteersController = new VolunteersController();
  static #errorController = new ErrorController();
  constructor() {
    super();
    this.initializeRoutes();
  }

  initializeRoutes() {
    this.get('/', Router.#homeController.showHomePage);

    // Organizations: public pages
    this.get('/organizations', Router.#organizationsController.showOrganizationsPage);
    this.get('/organization/:id', Router.#organizationsController.showOrganizationDetailsPage);
    // Organizations: admin only
    this.delete(
      '/organization/:id',
      requireRole('admin'),
      Router.#organizationsController.processDeleteOrganization
    );
    this.get(
      '/new-organization',
      requireRole('admin'),
      Router.#organizationsController.showNewOrganizationForm
    );
    this.post(
      '/new-organization',
      requireRole('admin'),
      OrganizationsController.validation,
      Router.#organizationsController.processNewOrganizationForm
    );
    this.get(
      '/edit-organization/:id',
      requireRole('admin'),
      Router.#organizationsController.showEditOrganizationForm
    );
    this.post(
      '/edit-organization/:id',
      requireRole('admin'),
      OrganizationsController.validation,
      Router.#organizationsController.processEditOrganizationForm
    );

    // Categories: public pages
    this.get('/categories', Router.#categoriesController.showCategoriesPage);
    this.get('/category/:id', Router.#categoriesController.showCategoryDetailsPage);
    // Categories: admin only
    this.delete(
      '/category/:id',
      requireRole('admin'),
      Router.#categoriesController.processDeleteCategory
    );
    this.get(
      '/assign-categories/:projectId',
      requireRole('admin'),
      Router.#categoriesController.showAssignCategoriesForm
    );
    this.post(
      '/assign-categories/:projectId',
      requireRole('admin'),
      Router.#categoriesController.processAssignCategoriesForm
    );
    this.get(
      '/new-category',
      requireRole('admin'),
      Router.#categoriesController.showNewCategoryForm
    );
    this.post(
      '/new-category',
      requireRole('admin'),
      CategoriesController.validation,
      Router.#categoriesController.processNewCategoryForm
    );
    this.get(
      '/edit-category/:id',
      requireRole('admin'),
      Router.#categoriesController.showEditCategoryForm
    );
    this.post(
      '/edit-category/:id',
      requireRole('admin'),
      CategoriesController.validation,
      Router.#categoriesController.processEditCategoryForm
    );

    // Projects: public pages
    this.get('/projects', Router.#projectsController.showProjectsPage);
    this.get('/project/:id', Router.#projectsController.showProjectDetailsPage);
    // Projects: admin only
    this.delete(
      '/project/:id',
      requireRole('admin'),
      Router.#projectsController.processDeleteProject
    );
    this.get('/new-project', requireRole('admin'), Router.#projectsController.showNewProjectForm);
    this.post(
      '/new-project',
      requireRole('admin'),
      ProjectsController.validation,
      Router.#projectsController.processNewProjectForm
    );
    this.get(
      '/edit-project/:id',
      requireRole('admin'),
      Router.#projectsController.showEditProjectForm
    );
    this.post(
      '/edit-project/:id',
      requireRole('admin'),
      ProjectsController.validation,
      Router.#projectsController.processEditProjectForm
    );

    // Users: registration and login (public), dashboard (logged in)
    this.get('/register', Router.#usersController.showUserRegistrationForm);
    this.post(
      '/register',
      UsersController.registrationValidation,
      Router.#usersController.processUserRegistrationForm
    );
    this.get('/login', Router.#usersController.showLoginForm);
    this.post('/login', UsersController.loginValidation, Router.#usersController.processLoginForm);
    this.get('/logout', Router.#usersController.processLogout);
    this.get('/dashboard', requireLogin, Router.#usersController.showDashboard);
    // Admin only: list of registered users (W05 assignment)
    this.get('/users', requireRole('admin', '/dashboard'), Router.#usersController.showUsersPage);

    // Volunteering (W06): logged-in users add or remove their own sign-up for a project
    this.post(
      '/project/:id/volunteer',
      requireLogin,
      Router.#volunteersController.processVolunteer
    );
    this.delete(
      '/project/:id/volunteer',
      requireLogin,
      Router.#volunteersController.processRemoveVolunteer
    );

    // error handling routes
    this.get('/test-error', Router.#errorController.throwError500);
  }
}

export { Router };
