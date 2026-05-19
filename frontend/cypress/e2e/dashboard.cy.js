describe('Dashboard Page', () => {
  it('shows all the info at dashboard for academic user', () => {
    // login as academic user
    cy.login('academic1@academic.com', 'Aa123456');
    // should navigate to another page when button at header is clicked
    cy.get('header')
      .contains('button', 'Dashboard')
      .click();
    cy.url().should('include', '/dashboard');
    cy.get('header')
      .contains('button', 'Course')
      .click();
    cy.url().should('include', '/courses');
    cy.get('header')
      .contains('button', 'Dashboard')
      .click();
    cy.get('header')
      .contains('button', 'Project')
      .click();
    cy.url().should('include', '/projects');
    cy.get('header')
      .contains('button', 'Dashboard')
      .click();
    cy.get('header')
      .contains('button', 'Job')
      .click();
    cy.url().should('include', '/jobs');
    cy.get('header')
      .contains('button', 'Dashboard')
      .click();

    // should display appropriate information
    cy.get('header')
      .get('img')
      .should('be.visible');
    cy.get('h1')
      .should('be.visible')
      .and('contain', 'Course Insight and Skills Alignment Platform');
    // my courses
    cy.get('div').contains('h3', 'My Courses');
    cy.get('div')
      .contains('button', 'More Courses')
      .click();
    cy.url().should('include', '/courses');
    cy.get('header')
      .contains('button', 'Dashboard')
      .click();
    // my projects
    cy.get('div').contains('h3', 'My Projects');
    cy.get('div')
      .contains('button', 'More Projects')
      .click();
    cy.url().should('include', '/projects');
    cy.get('header')
      .contains('button', 'Dashboard')
      .click();
    // my jobs
    cy.contains('h3', 'My Jobs');
    cy.get('div')
      .contains('button', 'More Jobs')
      .click();
    cy.url().should('include', '/jobs');
    cy.get('header')
      .contains('button', 'Dashboard')
      .click();
  });

  it('shows all the info at dashboard for student user', () => {
    // login as academic user
    cy.login('studenttest@student.com', 'Aa123456');

    // my courses
    cy.get('div').contains('h3', 'My Courses');
    cy.get('div')
      .contains('button', 'More Courses')
      .click();
    cy.url().should('include', '/courses');
    cy.get('header')
      .contains('button', 'Dashboard')
      .click();
    // my projects
    cy.get('div').contains('h3', 'Projects Recommendation');
    cy.get('div')
      .contains('button', 'More Projects')
      .click();
    cy.url().should('include', '/projects');
    cy.get('header')
      .contains('button', 'Dashboard')
      .click();
    // my jobs
    cy.get('div').contains('h3', 'My Saved Jobs');
    cy.get('div')
      .contains('button', 'More Jobs')
      .click();
    cy.url().should('include', '/jobs');
    cy.get('header')
      .contains('button', 'Dashboard')
      .click();
  });

  it('shows all the info at dashboard for admin user', () => {
    // login as academic user
    cy.login('admin@admin.com', 'Aa123456');

    // applicants
    cy.get('div').contains('h3', 'Applicants List');

    // projects
    cy.get('div').contains('h3', 'New Releasd Projects');
    cy.get('div')
      .contains('button', 'More Projects')
      .click();
    cy.url().should('include', '/projects');
    cy.get('header')
      .contains('button', 'Dashboard')
      .click();
    // jobs
    cy.get('div').contains('h3', 'New Releasd Jobs');
    cy.get('div')
      .contains('button', 'More Jobs')
      .click();
    cy.url().should('include', '/jobs');
    cy.get('header')
      .contains('button', 'Dashboard')
      .click();
  });
});
