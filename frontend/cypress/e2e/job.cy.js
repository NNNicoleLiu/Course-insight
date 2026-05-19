describe('Job Page', () => {
  it('shows job page for academic user', () => {
    // login as academic user
    cy.login('academic1@academic.com', 'Aa123456');
    cy.wait(1000);
    cy.get('header')
      .contains('button', 'Job')
      .click();
    cy.contains('div', 'My Jobs');
    cy.wait(1000);
    cy.contains('div', 'All Jobs');

    // add new job
    cy.contains('button', 'Create new job').click();
    cy.get('input[type=text')
      .eq(1)
      .type('test job title');
    cy.get('input[type=text')
      .eq(2)
      .type('test compony name');
    cy.get('input[type=text')
      .eq(3)
      .type('test location');
    cy.get('textarea').type('test description');
    cy.get('input[type=text')
      .eq(5)
      .type('test link');
    cy.get('input[type=text')
      .eq(6)
      .type('test work type');
    cy.get('input[type=text')
      .eq(7)
      .type('test experience level');
    cy.get('input[type=text')
      .eq(8)
      .type('test salary');
    cy.get('input[type=text')
      .eq(9)
      .type('test skills');
    cy.wait(1000);
    cy.contains('button[type=submit]', 'Create').click();
    cy.wait(1000);
    cy.get('div')
      .eq(8)
      .get('[aria-label="Click to check job detail"]')
      .eq(0)
      .click();
    cy.wait(1000);
    cy.get('header')
      .contains('button', 'Job')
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
    cy.contains('span', 'Delete')
      .eq(0)
      .click();
  });

  it('shows projects page  student user', () => {
    // login as student user
    cy.login('studenttest@student.com', 'Aa123456');
    cy.wait(1000);
    cy.get('header')
      .contains('button', 'Job')
      .click();

    cy.contains('div', 'My Jobs');
    cy.contains('div', 'Recommended Jobs');
    cy.contains('div', 'All Jobs');

    cy.get('[aria-label="Click to check job detail"]')
      .eq(0)
      .click();
    cy.contains('button', 'Add to Saved Jobs').click();
    cy.contains('button', 'Remove from Saved Jobs');
    cy.contains('button', 'Remove from Saved Jobs').click();
  });
});
