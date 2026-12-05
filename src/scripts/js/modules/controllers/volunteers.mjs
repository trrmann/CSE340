import { BaseController } from '../library/baseController.mjs';
import { ProjectsModel } from '../models/projects.mjs';
import { ProjectVolunteersModel } from '../models/projectVolunteers.mjs';

/**
 * Volunteer sign-ups (W06). Both routes are protected by requireLogin, so req.session.user
 * is always set here. A user can only add or remove their OWN sign-up: the user id comes
 * from the session, never from the form.
 */
class VolunteersController extends BaseController {
  /** The models are passed in (tests can pass fakes); the defaults are the real models. */
  constructor({
    projectsModel = new ProjectsModel(),
    projectVolunteersModel = new ProjectVolunteersModel(),
  } = {}) {
    super();
    this.projectsModel = projectsModel;
    this.projectVolunteersModel = projectVolunteersModel;
  }

  /**
   * Where to go after removing a sign-up: back to the page the form was on. The form sends
   * returnTo; only the two known values are accepted, so the browser can never choose an
   * arbitrary redirect address.
   */
  static #returnPath(req, projectId) {
    return req.body.returnTo === 'dashboard' ? '/dashboard' : `/project/${projectId}`;
  }

  /** POST /project/:id/volunteer */
  processVolunteer = async (req, res, next) => {
    const projectId = this.parseId(req.params.id);
    const project = projectId ? await this.projectsModel.getProjectDetails(projectId) : null;
    if (!project) {
      return next(this.notFound('Project Not Found'));
    }
    try {
      const added = await this.projectVolunteersModel.addVolunteer(
        req.session.user.user_id,
        projectId
      );
      if (added) {
        req.flash('success', `You are now volunteering for '${project.title}'.`);
      } else {
        req.flash('info', `You are already volunteering for '${project.title}'.`);
      }
    } catch (error) {
      console.error('Error adding volunteer:', error);
      req.flash('error', 'There was an error signing you up. Please try again.');
    }
    res.redirect(303, `/project/${projectId}`);
  };

  /** DELETE /project/:id/volunteer (a POST form with ?_method=DELETE) */
  processRemoveVolunteer = async (req, res, next) => {
    const projectId = this.parseId(req.params.id);
    const project = projectId ? await this.projectsModel.getProjectDetails(projectId) : null;
    if (!project) {
      return next(this.notFound('Project Not Found'));
    }
    try {
      const removed = await this.projectVolunteersModel.removeVolunteer(
        req.session.user.user_id,
        projectId
      );
      if (removed) {
        req.flash('success', `You are no longer volunteering for '${project.title}'.`);
      } else {
        req.flash('info', `You were not volunteering for '${project.title}'.`);
      }
    } catch (error) {
      console.error('Error removing volunteer:', error);
      req.flash('error', 'There was an error removing you. Please try again.');
    }
    res.redirect(303, VolunteersController.#returnPath(req, projectId));
  };
}

export { VolunteersController };
