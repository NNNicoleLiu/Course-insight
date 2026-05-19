describe('Project Page', () => {
  it('shows projects page for academic user', () => {
    // login as academic user
    cy.login('academic1@academic.com', 'Aa123456');
    cy.wait(1000);
    cy.get('header')
      .contains('button', 'Project')
      .click();
    cy.get('div').contains('h3', 'My Projects');
    cy.get('div').contains('h3', 'All Projects');

    // add new project
    cy.get('div')
      .contains('button', 'Add New Project')
      .click();
    cy.get('div')
      .get('[aria-label="project title"]')
      .type('test project title');
    cy.get('div')
      .get('[aria-label="project background"]')
      .type('test project background');
    cy.get('div')
      .get('input[type=radio')
      .eq(0)
      .click();
    cy.get('div')
      .get('input[type=number')
      .eq(0)
      .clear()
      .type(4);
    cy.get('div')
      .get('input[type=number')
      .eq(1)
      .clear()
      .type(2);
    cy.get('div')
      .get('input[type=number')
      .eq(2)
      .clear()
      .type(6);
    cy.get('div')
      .get('[aria-label="project scope"]')
      .type('test project scope');
    cy.get('div')
      .get('[aria-label="project requirement"]')
      .type('test project');
    cy.get('div')
      .get('[aria-label="project courses"]')
      .type('COMP9020');
    cy.get('div')
      .get('[aria-label="project outcome"]')
      .type('test outcome');
    cy.wait(1000);
    cy.get('div')
      .contains('button', 'Save')
      .click();
    cy.wait(1000);
    cy.get('div')
      .eq(8)
      .get('[aria-label="Click to check detail and applicants"]')
      .eq(0)
      .click();
    cy.wait(1000);
    cy.get('header')
      .contains('button', 'Project')
      .click();
    cy.wait(1000);

    // edit
    cy.get('div')
      .contains('span', 'Edit')
      .eq(0)
      .click();
    cy.wait(1000);
    cy.get('div')
      .contains('button', 'Cancel')
      .click();
    cy.wait(1000);
    // delete
    cy.get('div')
      .contains('span', 'Delete')
      .eq(0)
      .click();
    cy.wait(1000);
    cy.get('div')
      .contains('button', 'No')
      .click();
    cy.wait(1000);

    cy.get('div')
      .contains('span', 'Delete')
      .eq(0)
      .click();
    cy.wait(1000);
    cy.get('div')
      .contains('button', 'Yes')
      .click();
    cy.wait(1000);
  });

  it('shows projects page  student user', () => {
    // login as student user
    cy.login('studenttest@student.com', 'Aa123456');
    cy.wait(1000);
    cy.get('header')
      .contains('button', 'Project')
      .click();

    cy.get('div').contains('h3', 'Projects In Progress');
    cy.get('div').contains('h3', 'Applied Projects');
    cy.get('div').contains('h3', 'My Group');
    cy.get('div').contains('h3', 'Projects Recommendation');
    cy.get('div').contains('h3', 'All Projects');

    cy.get('[aria-label="Click to check detail and apply"]')
      .eq(0)
      .click();
  });
});
